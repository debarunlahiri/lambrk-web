import { absoluteMediaUrl } from "../node";
import { API_BASE, ApiError, fetchJson } from "../client";
import type {
  AuthResponse,
  LoginRequest,
  RegisterRequest,
} from "../types/auth";

interface NodeAuthUser {
  id: string;
  username: string;
  displayName?: string | null;
  bio?: string | null;
  location?: string | null;
  website?: string | null;
  avatarUrl?: string | null;
  coverUrl?: string | null;
  isBanned?: boolean;
  karma?: number;
  createdAt: string;
  updatedAt?: string;
}

interface NodeAuthData {
  accessToken: string;
  refreshToken: string;
  user: NodeAuthUser;
  recoveryToken?: string;
  recoveryTokenQR?: string;
  password?: string;
  isNewUser?: boolean;
}

export interface NodeAuthResponse {
  success: boolean;
  data: NodeAuthData;
}

function normalizeAuth(response: NodeAuthResponse): AuthResponse {
  const data = response?.data;
  if (
    !response?.success ||
    !data?.accessToken ||
    !data.refreshToken ||
    !data.user
  ) {
    throw new ApiError({
      status: 502,
      detail: "The server returned an incomplete sign-in response.",
    });
  }

  let expiresAt: number;
  try {
    const encoded = data.accessToken.split(".")[1];
    const base64 = encoded.replace(/-/g, "+").replace(/_/g, "/");
    const payload = JSON.parse(
      atob(base64.padEnd(Math.ceil(base64.length / 4) * 4, "=")),
    );
    if (typeof payload.exp !== "number" || !Number.isFinite(payload.exp)) {
      throw new Error("Missing token expiry");
    }
    expiresAt = payload.exp;
  } catch {
    throw new ApiError({
      status: 502,
      detail: "The server returned an invalid sign-in token.",
    });
  }

  const user = data.user;
  return {
    accessToken: data.accessToken,
    refreshToken: data.refreshToken,
    tokenType: "Bearer",
    expiresIn: Math.max(1, expiresAt - Math.floor(Date.now() / 1000)),
    recoveryToken: data.recoveryToken,
    recoveryTokenQR: data.recoveryTokenQR,
    generatedPassword: data.password,
    isNewUser: data.isNewUser,
    user: {
      id: user.id,
      username: user.username,
      displayName: user.displayName || user.username,
      bio: user.bio ?? null,
      location: user.location ?? null,
      website: user.website ?? null,
      avatarUrl: absoluteMediaUrl(user.avatarUrl),
      headerImageUrl: absoluteMediaUrl(user.coverUrl),
      isActive: !user.isBanned,
      isVerified: false,
      karma: user.karma ?? 0,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt || user.createdAt,
    },
  };
}

export async function register(data: RegisterRequest): Promise<AuthResponse> {
  const response = await fetchJson<NodeAuthResponse>(
    `${API_BASE}/api/auth/signup`,
    {
      method: "POST",
      body: JSON.stringify({
        customUsername: data.username,
        displayName: data.displayName,
        bio: data.bio,
      }),
    },
  );
  return normalizeAuth(response);
}

export async function login(data: LoginRequest): Promise<AuthResponse> {
  const response = await fetchJson<NodeAuthResponse>(
    `${API_BASE}/api/auth/login`,
    {
      method: "POST",
      body: JSON.stringify({ ...data, rememberMe: true }),
    },
  );
  return normalizeAuth(response);
}

export async function refreshToken(token: string): Promise<AuthResponse> {
  const response = await fetchJson<NodeAuthResponse>(
    `${API_BASE}/api/auth/refresh-token`,
    {
      method: "POST",
      body: JSON.stringify({ refreshToken: token }),
    },
  );
  return normalizeAuth(response);
}

export async function checkUsername(username: string, signal?: AbortSignal) {
  const { nodeRequest, apiPath } = await import("../node");
  return nodeRequest<{
    available: boolean;
    message?: string;
    suggestion?: string;
  }>(apiPath("/api/auth/username-available", { username }), { signal });
}

export async function signInWithGoogleCredential(
  credential: string,
): Promise<AuthResponse> {
  const apiKey = process.env.NEXT_PUBLIC_FIREBASE_API_KEY;
  if (!apiKey)
    throw new ApiError({
      status: 503,
      detail: "Google sign-in is not configured yet.",
    });
  let firebase: Response;
  try {
    firebase = await fetch(
      `https://identitytoolkit.googleapis.com/v1/accounts:signInWithIdp?key=${encodeURIComponent(apiKey)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          postBody: new URLSearchParams({
            id_token: credential,
            providerId: "google.com",
          }).toString(),
          requestUri: window.location.origin,
          returnSecureToken: true,
        }),
        signal: AbortSignal.timeout(20000),
      },
    );
  } catch {
    throw new ApiError({
      status: 0,
      detail: "Could not reach Google sign-in. Please try again.",
    });
  }
  const result = await firebase.json();
  if (!firebase.ok || !result.idToken) {
    const configurationError =
      /OPERATION_NOT_ALLOWED|UNAUTHORIZED_DOMAIN|API_KEY|INVALID_IDP_RESPONSE/.test(
        result.error?.message || "",
      );
    throw new ApiError({
      status: firebase.status,
      detail: configurationError
        ? "Google sign-in is not available for this website yet. Please use your username for now."
        : "Google sign-in failed. Please try again.",
    });
  }
  const response = await fetchJson<NodeAuthResponse>(
    `${API_BASE}/api/auth/google`,
    {
      method: "POST",
      body: JSON.stringify({ idToken: result.idToken }),
    },
  );
  return normalizeAuth(response);
}

export async function changePassword(
  currentPassword: string,
  newPassword: string,
) {
  const { nodeMutation } = await import("../node");
  await nodeMutation("/api/auth/change-password", {
    currentPassword,
    newPassword,
  });
}

export async function recoverAccount(
  username: string,
  recoveryToken: string,
  newPassword: string,
) {
  const { nodeMutation, nodeRequest } = await import("../node");
  const profile = await nodeRequest<{ user: NodeAuthUser }>(
    `/api/users/${encodeURIComponent(username)}`,
  );
  const data = await nodeMutation<{
    accessToken: string;
    refreshToken: string;
    newRecoveryToken: string;
    recoveryTokenQR?: string;
  }>("/api/auth/recover", { username, recoveryToken, newPassword });
  return normalizeAuth({
    success: true,
    data: { ...data, user: profile.user, recoveryToken: data.newRecoveryToken },
  });
}

export async function revokeSession(accessToken: string, refreshToken: string) {
  const { nodeRequest } = await import("../node");
  await nodeRequest("/api/auth/logout", {
    method: "POST",
    headers: { Authorization: `Bearer ${accessToken}` },
    body: JSON.stringify({ refreshToken }),
  });
}

export async function regenerateRecoveryToken() {
  const { nodeMutation } = await import("../node");
  return nodeMutation<{ recoveryToken: string }>("/api/auth/regenerate-token");
}
