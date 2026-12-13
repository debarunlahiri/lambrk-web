import { API_BASE, fetchJson } from "../client";
import type { PaginatedPosts } from "../types/post";

export async function bookmarkPost(postId: string): Promise<void> {
  await fetchJson<void>(`${API_BASE}/api/bookmarks/${postId}`, {
    method: "POST",
  });
}

export async function unbookmarkPost(postId: string): Promise<void> {
  await fetchJson<void>(`${API_BASE}/api/bookmarks/${postId}`, {
    method: "DELETE",
  });
}

export async function getBookmarkStatus(postId: string): Promise<{ bookmarked: boolean }> {
  return fetchJson<{ bookmarked: boolean }>(`${API_BASE}/api/bookmarks/${postId}/status`);
}

export async function listBookmarks(page = 0, size = 20): Promise<PaginatedPosts> {
  return fetchJson<PaginatedPosts>(
    `${API_BASE}/api/bookmarks?page=${page}&size=${size}`
  );
}

export async function getBookmarkCount(): Promise<{ count: number }> {
  return fetchJson<{ count: number }>(`${API_BASE}/api/bookmarks/count`);
}
