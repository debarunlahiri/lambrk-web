import type { ApiErrorResponse } from "./types/error";

export const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:9500";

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

export class ApiError extends Error {
  status: number;
  title: string;
  fieldErrors: Record<string, string> | null;

  constructor(response: ApiErrorResponse) {
    const detail = response.detail || response.message || `HTTP ${response.status}`;
    super(detail);
    this.name = "ApiError";
    this.status = response.status;
    this.title = response.title || "Error";
    this.fieldErrors = response.fieldErrors || null;
  }
}

export async function fetchJson<T>(url: string, init?: RequestInit, retry = true): Promise<T> {
  const token = getToken();
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...((init?.headers as Record<string, string>) || {}),
  };

  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  try {
    const res = await fetch(url, {
      ...init,
      headers,
    });

    if (!res.ok) {
      // Auto-refresh on 401 (but not for auth endpoints)
      if (res.status === 401 && retry && unauthorizedHandler && !url.includes("/auth/")) {
        const refreshed = await unauthorizedHandler();
        if (refreshed) {
          // Retry once with new token
          return fetchJson<T>(url, init, false);
        }
      }

      const errBody = await res.json().catch(() => ({ status: res.status, detail: res.statusText })) as ApiErrorResponse;
      throw new ApiError(errBody);
    }

    // Handle empty responses (e.g. 204 No Content on DELETE)
    const contentLength = res.headers.get("content-length");
    if (res.status === 204 || contentLength === "0" || !contentLength) {
      return undefined as T;
    }

    return res.json();
  } catch (err) {
    if (err instanceof ApiError) throw err;
    if (err instanceof TypeError) {
      throw new ApiError({ status: 0, detail: "Cannot connect to server. Please check your connection or try again later." });
    }
    throw new ApiError({ status: 0, detail: "An unexpected error occurred. Please try again." });
  }
}
