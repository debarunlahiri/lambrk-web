import type { ApiErrorResponse } from "./types/error";

export const API_BASE = (
  process.env.NEXT_PUBLIC_API_URL || "https://api.lambrk.com"
).replace(/\/+$/, "");

export function getToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("lambrk_access_token");
}

// ─── Unauthorized handler for auto-refresh ───

type UnauthorizedHandler = () => Promise<boolean>;

let unauthorizedHandler: UnauthorizedHandler | null = null;

export function setUnauthorizedHandler(handler: UnauthorizedHandler) {
  unauthorizedHandler = handler;
}

export function clearUnauthorizedHandler() {
  unauthorizedHandler = null;
}

export async function refreshAccess() {
  return unauthorizedHandler ? unauthorizedHandler() : false;
}

export function sessionOwner(): string | null {
  if (typeof window === "undefined") return null;
  try {
    const user = JSON.parse(localStorage.getItem("lambrk_user") || "null");
    return typeof user?.id === "string" ? user.id : null;
  } catch {
    return null;
  }
}

export class ApiError extends Error {
  status: number;
  title: string;
  fieldErrors: Record<string, string> | null;

  constructor(response: ApiErrorResponse) {
    const serverError =
      typeof response.error === "string"
        ? response.error
        : response.error?.message;
    const detail =
      response.detail ||
      serverError ||
      response.message ||
      `HTTP ${response.status}`;
    super(detail);
    this.name = "ApiError";
    this.status = response.status;
    this.title = response.title || "Error";
    this.fieldErrors = response.fieldErrors || null;
  }
}

export async function fetchJson<T>(
  url: string,
  init?: RequestInit,
  retry = true,
): Promise<T> {
  const token = getToken();
  const owner = sessionOwner();
  const headers = new Headers(init?.headers);
  if (!(init?.body instanceof FormData) && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  if (token && !headers.has("Authorization")) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  try {
    const res = await fetch(url, {
      ...init,
      headers,
    });

    if (!res.ok) {
      // Auto-refresh on 401 (but not for auth endpoints)
      if (
        res.status === 401 &&
        retry &&
        unauthorizedHandler &&
        !url.includes("/auth/")
      ) {
        if (owner !== sessionOwner())
          throw new ApiError({
            status: 409,
            detail: "Your account changed. Please try again.",
          });
        const refreshed = await unauthorizedHandler();
        if (owner !== sessionOwner()) {
          throw new ApiError({
            status: 409,
            detail: "Your account changed. Please try again.",
          });
        }
        if (refreshed) {
          // Retry once with new token
          return fetchJson<T>(url, init, false);
        }
      }

      const errBody = (await res
        .json()
        .catch(() => ({}))) as Partial<ApiErrorResponse>;
      throw new ApiError({ ...errBody, status: res.status });
    }

    // Handle empty responses (e.g. 204 No Content on DELETE)
    if (res.status === 204) {
      return undefined as T;
    }

    const body = await res.text();
    if (!body.trim()) return undefined as T;

    try {
      return JSON.parse(body) as T;
    } catch {
      throw new ApiError({
        status: res.status,
        detail:
          "The server returned an invalid response. Please try again later.",
      });
    }
  } catch (err) {
    if (err instanceof DOMException && err.name === "AbortError") throw err;
    if (err instanceof ApiError) throw err;
    if (err instanceof TypeError) {
      throw new ApiError({
        status: 0,
        detail:
          "Cannot connect to server. Please check your connection or try again later.",
      });
    }
    throw new ApiError({
      status: 0,
      detail: "An unexpected error occurred. Please try again.",
    });
  }
}
