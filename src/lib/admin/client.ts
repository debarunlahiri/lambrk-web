export const ADMIN_API = process.env.NEXT_PUBLIC_ADMIN_API_URL || "http://localhost:4400";
const TOKEN_KEY = "lambrk_admin_token";
export const SIGNED_OUT_EVENT = "lambrk:admin-signed-out";

export const getAdminToken = () => (typeof window === "undefined" ? null : sessionStorage.getItem(TOKEN_KEY));
export const clearAdminToken = () => sessionStorage.removeItem(TOKEN_KEY);

/** Forgets the session and returns to the sign-in form. */
export function endAdminSession() {
  clearAdminToken();
  window.dispatchEvent(new Event(SIGNED_OUT_EVENT));
}

export async function adminRequest(path: string, init: RequestInit = {}): Promise<Response> {
  const token = getAdminToken();
  const headers: Record<string, string> = { ...(init.headers as Record<string, string>) };
  if (token) headers.Authorization = `Bearer ${token}`;
  let res: Response;
  try {
    res = await fetch(`${ADMIN_API}/api/admin${path}`, { ...init, headers });
  } catch {
    throw new Error(`Couldn't reach the server at ${ADMIN_API}`);
  }
  if (res.ok) return res;
  const body = await res.json().catch(() => ({}));
  if (res.status === 401 && token) {
    endAdminSession();
  }
  throw new Error(typeof body.error === "string" ? body.error : `Request failed (${res.status})`);
}

export async function adminGet<T>(path: string, params: Record<string, string | number> = {}): Promise<T> {
  const query = new URLSearchParams(
    Object.entries(params)
      .filter(([, value]) => value !== "")
      .map(([key, value]) => [key, String(value)]),
  ).toString();
  const res = await adminRequest(query ? `${path}?${query}` : path);
  return (await res.json()).data;
}

export async function adminPost<T>(path: string, body: unknown): Promise<T> {
  const res = await adminRequest(path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  return (await res.json()).data;
}

export async function adminLogin(email: string, password: string): Promise<string> {
  const data = await adminPost<{ accessToken: string; admin: { email: string } }>("/login", { email, password });
  sessionStorage.setItem(TOKEN_KEY, data.accessToken);
  return data.admin.email;
}

export const adminMe = async () => (await adminGet<{ email: string }>("/me")).email;

/** Where a stored upload is served from. */
export const mediaUrl = (path: string) => (/^https?:\/\//.test(path) ? path : `${ADMIN_API}${path}`);
