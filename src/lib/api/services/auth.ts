import { API_BASE, fetchJson } from "../client";
import type { AuthResponse, LoginRequest, RegisterRequest } from "../types/auth";

export async function register(data: RegisterRequest): Promise<AuthResponse> {
  return fetchJson<AuthResponse>(`${API_BASE}/api/auth/register`, {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export async function login(data: LoginRequest): Promise<AuthResponse> {
  return fetchJson<AuthResponse>(`${API_BASE}/api/auth/login`, {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export async function refreshToken(token: string): Promise<AuthResponse> {
  return fetchJson<AuthResponse>(`${API_BASE}/api/auth/refresh`, {
    method: "POST",
    headers: { "Content-Type": "text/plain" },
    body: token,
  });
}
