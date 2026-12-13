import { API_BASE, ApiError, fetchJson } from "../client";
import type { AuthResponse, LoginRequest, RegisterRequest } from "../types/auth";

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
}

interface NodeAuthResponse {
  success: boolean;
  data: NodeAuthData;
}

function normalizeAuth(response: NodeAuthResponse): AuthResponse {
  const data = response?.data;
  if (!response?.success || !data?.accessToken || !data.refreshToken || !data.user) {
    throw new ApiError({
      status: 502,
      detail: "The server returned an incomplete sign-in response.",
    });
  }

  let expiresAt: number;
  try {
    const encoded = data.accessToken.split(".")[1];
    const base64 = encoded.replace(/-/g, "+").replace(/_/g, "/");
    const payload = JSON.parse(atob(base64.padEnd(Math.ceil(base64.length / 4) * 4, "=")));
    if (typeof payload.exp !== "number" || !Number.isFinite(payload.exp)) {
      throw new Error("Missing token expiry");
    }
    expiresAt = payload.exp;
  } catch {
    throw new ApiError({ status: 502, detail: "The server returned an invalid sign-in token." });
  }

  const user = data.user;
  return {
    accessToken: data.accessToken,
    refreshToken: data.refreshToken,
    tokenType: "Bearer",
    expiresIn: Math.max(1, expiresAt - Math.floor(Date.now() / 1000)),
    recoveryToken: data.recoveryToken,
    user: {
      id: user.id,
      username: user.username,
      displayName: user.displayName || user.username,
      bio: user.bio ?? null,
      location: user.location ?? null,
      website: user.website ?? null,
      avatarUrl: user.avatarUrl ?? null,
      headerImageUrl: user.coverUrl ?? null,
      isActive: !user.isBanned,
      isVerified: false,
      karma: user.karma ?? 0,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt || user.createdAt,
    },
  };
}

export async function register(data: RegisterRequest): Promise<AuthResponse> {
  const response = await fetchJson<NodeAuthResponse>(`${API_BASE}/api/auth/register`, {
    method: "POST",
    body: JSON.stringify(data),
  });
  return normalizeAuth(response);
}

export async function login(data: LoginRequest): Promise<AuthResponse> {
  const response = await fetchJson<NodeAuthResponse>(`${API_BASE}/api/auth/login`, {
    method: "POST",
    body: JSON.stringify(data),
  });
  return normalizeAuth(response);
}

export async function refreshToken(token: string): Promise<AuthResponse> {
  const response = await fetchJson<NodeAuthResponse>(`${API_BASE}/api/auth/refresh-token`, {
    method: "POST",
    body: JSON.stringify({ refreshToken: token }),
  });
  return normalizeAuth(response);
}
