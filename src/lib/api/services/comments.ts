import { API_BASE, fetchJson, getToken } from "../client";
import type { ApiComment, PaginatedComments } from "../types/comment";

export async function listCommentsForPost(
  postId: string,
  page = 0,
  size = 20
): Promise<PaginatedComments> {
  return fetchJson<PaginatedComments>(
    `${API_BASE}/api/comments/post/${postId}?page=${page}&size=${size}`
  );
}

export async function createComment(data: {
  content: string;
  postId: string;
  parentCommentId: string | null;
}): Promise<ApiComment> {
  return fetchJson<ApiComment>(`${API_BASE}/api/comments`, {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export async function getComment(commentId: string): Promise<ApiComment> {
  return fetchJson<ApiComment>(`${API_BASE}/api/comments/${commentId}`);
}

export async function deleteComment(commentId: string): Promise<void> {
  await fetch(`${API_BASE}/api/comments/${commentId}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${getToken() || ""}` },
  });
}
