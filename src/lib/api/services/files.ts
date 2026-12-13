import { API_BASE, ApiError, fetchJson, getToken } from "../client";
import type { ApiErrorResponse } from "../types/error";
import type { ApiFile, FileStats, FileType, FileUpdateRequest, PaginatedFiles } from "../types/file";

export async function uploadFiles(data: {
  files: File[];
  type: FileType;
  fileName?: string;
  description?: string;
  isPublic?: boolean;
  isNSFW?: boolean;
  altText?: string;
}): Promise<ApiFile[]> {
  const token = getToken();
  const formData = new FormData();
  data.files.forEach((f) => formData.append("files", f));
  formData.append("type", data.type);
  if (data.fileName) formData.append("fileName", data.fileName);
  if (data.description) formData.append("description", data.description);
  if (data.isPublic !== undefined) formData.append("isPublic", String(data.isPublic));
  if (data.isNSFW !== undefined) formData.append("isNSFW", String(data.isNSFW));
  if (data.altText) formData.append("altText", data.altText);

  const headers: Record<string, string> = {};
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  try {
    const res = await fetch(`${API_BASE}/api/files/upload`, {
      method: "POST",
      headers,
      body: formData,
    });

    if (!res.ok) {
      const errBody = await res.json().catch(() => ({ status: res.status, detail: res.statusText })) as ApiErrorResponse;
      throw new ApiError(errBody);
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

export async function uploadFile(data: {
  file: File;
  type: FileType;
  fileName?: string;
  description?: string;
  isPublic?: boolean;
  isNSFW?: boolean;
  altText?: string;
}): Promise<ApiFile> {
  const results = await uploadFiles({
    files: [data.file],
    type: data.type,
    fileName: data.fileName,
    description: data.description,
    isPublic: data.isPublic,
    isNSFW: data.isNSFW,
    altText: data.altText,
  });
  if (!results.length) {
    throw new ApiError({ status: 500, detail: "Upload succeeded but no file metadata was returned." });
  }
  return results[0];
}

export async function getFile(fileId: string): Promise<ApiFile> {
  return fetchJson<ApiFile>(`${API_BASE}/api/files/${fileId}`);
}

export async function getFileContent(fileId: string): Promise<Blob> {
  const token = getToken();
  const headers: Record<string, string> = {};
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }
  const res = await fetch(`${API_BASE}/api/files/${fileId}/content`, { headers });
  if (!res.ok) {
    const errBody = await res.json().catch(() => ({ status: res.status, detail: res.statusText })) as ApiErrorResponse;
    throw new ApiError(errBody);
  }
  return res.blob();
}

export async function listUserFiles(page = 0, size = 20): Promise<PaginatedFiles> {
  return fetchJson<PaginatedFiles>(`${API_BASE}/api/files?page=${page}&size=${size}`);
}

export async function listFilesByType(type: string, page = 0, size = 20): Promise<PaginatedFiles> {
  return fetchJson<PaginatedFiles>(`${API_BASE}/api/files/type/${type}?page=${page}&size=${size}`);
}

export async function listPublicFiles(page = 0, size = 20): Promise<PaginatedFiles> {
  return fetchJson<PaginatedFiles>(`${API_BASE}/api/files/public?page=${page}&size=${size}`);
}

export async function deleteFile(fileId: string): Promise<void> {
  await fetchJson<void>(`${API_BASE}/api/files/${fileId}`, {
    method: "DELETE",
  });
}

export async function updateFile(fileId: string, data: FileUpdateRequest): Promise<ApiFile> {
  return fetchJson<ApiFile>(`${API_BASE}/api/files/${fileId}`, {
    method: "PUT",
    body: JSON.stringify(data),
  });
}

export async function getFileStats(): Promise<FileStats> {
  return fetchJson<FileStats>(`${API_BASE}/api/files/stats`);
}

export async function searchFiles(query: string, limit = 20): Promise<ApiFile[]> {
  return fetchJson<ApiFile[]>(
    `${API_BASE}/api/files/search?query=${encodeURIComponent(query)}&limit=${limit}`
  );
}

export async function getRecentFiles(limit = 10): Promise<ApiFile[]> {
  return fetchJson<ApiFile[]>(`${API_BASE}/api/files/recent?limit=${limit}`);
}
