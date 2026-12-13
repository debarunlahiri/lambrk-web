import { API_BASE, fetchJson } from "../client";

export async function votePost(postId: string, voteType: "LIKE" | "DISLIKE"): Promise<void> {
  await fetchJson<void>(`${API_BASE}/api/votes/post`, {
    method: "POST",
    body: JSON.stringify({ voteType, postId, commentId: null }),
  });
}

export async function voteComment(commentId: string, voteType: "LIKE" | "DISLIKE"): Promise<void> {
  await fetchJson<void>(`${API_BASE}/api/votes/comment`, {
    method: "POST",
    body: JSON.stringify({ voteType, postId: null, commentId }),
  });
}
