const ADMIN_API = process.env.NEXT_PUBLIC_ADMIN_API_URL || "http://localhost:4406";
const TOKEN_KEY = "lambrk_admin_token";

export interface AdminFile {
  id: string;
  originalName: string;
  mimeType: string;
  size: number;
  description: string | null;
  uploadedAt: string;
}

export interface AdminFileList {
  files: AdminFile[];
  total: number;
  totalSize: number;
}

export class AdminAuthError extends Error {}

export const getAdminToken = () =>
  typeof window === "undefined" ? null : sessionStorage.getItem(TOKEN_KEY);
export const clearAdminToken = () => sessionStorage.removeItem(TOKEN_KEY);

async function request(path: string, init: RequestInit = {}): Promise<Response> {
  const token = getAdminToken();
  const headers: Record<string, string> = { ...(init.headers as Record<string, string>) };
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(`${ADMIN_API}/api/admin${path}`, { ...init, headers });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    if (res.status === 401 && token) {
      clearAdminToken();
      throw new AdminAuthError(body.error || "Session expired");
    }
    throw new Error(body.error || `HTTP ${res.status}`);
  }
  return res;
}

export async function adminLogin(email: string, password: string): Promise<string> {
  const res = await request("/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  const { data } = await res.json();
  sessionStorage.setItem(TOKEN_KEY, data.accessToken);
  return data.admin.email;
}

export async function adminMe(): Promise<string> {
  const res = await request("/me");
  return (await res.json()).data.email;
}

export async function adminListFiles(q = ""): Promise<AdminFileList> {
  const res = await request(`/files?limit=200${q ? `&q=${encodeURIComponent(q)}` : ""}`);
  return (await res.json()).data;
}

export async function adminUploadFile(file: File, description?: string): Promise<AdminFile> {
  const form = new FormData();
  form.append("file", file);
  if (description) form.append("description", description);
  const res = await request("/files", { method: "POST", body: form });
  return (await res.json()).data;
}

export async function adminDeleteFile(id: string): Promise<void> {
  await request(`/files/${id}`, { method: "DELETE" });
}

/** Fetches the file with auth and returns a blob (for download or preview). */
export async function adminFetchFileBlob(id: string): Promise<Blob> {
  const res = await request(`/files/${id}/download`);
  return res.blob();
}

export async function adminDownloadFile(file: AdminFile): Promise<void> {
  const blob = await adminFetchFileBlob(file.id);
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = file.originalName;
  a.click();
  URL.revokeObjectURL(url);
}
