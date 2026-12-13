import { API_BASE, fetchJson } from "../client";
import type { CreatePostRequest, FeedPost, PaginatedPosts } from "../types/post";

export async function createPost(data: CreatePostRequest): Promise<FeedPost> {
  return fetchJson<FeedPost>(`${API_BASE}/api/posts`, {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export async function getPost(postId: string): Promise<FeedPost> {
  return fetchJson<FeedPost>(`${API_BASE}/api/posts/${postId}`);
}

export async function updatePost(postId: string, data: CreatePostRequest): Promise<FeedPost> {
  return fetchJson<FeedPost>(`${API_BASE}/api/posts/${postId}`, {
    method: "PUT",
    body: JSON.stringify(data),
  });
}

export async function deletePost(postId: string): Promise<void> {
  await fetchJson<void>(`${API_BASE}/api/posts/${postId}`, {
    method: "DELETE",
  });
}

export async function listPostsHot(page = 0, size = 20): Promise<PaginatedPosts> {
  return fetchJson<PaginatedPosts>(`${API_BASE}/api/posts/hot?page=${page}&size=${size}`);
}

export async function listPostsNew(page = 0, size = 20): Promise<PaginatedPosts> {
  return fetchJson<PaginatedPosts>(`${API_BASE}/api/posts/new?page=${page}&size=${size}`);
}

export async function listPostsTop(page = 0, size = 20): Promise<PaginatedPosts> {
  return fetchJson<PaginatedPosts>(`${API_BASE}/api/posts/top?page=${page}&size=${size}`);
}

export async function listCommunityPosts(communityId: string, page = 0, size = 20): Promise<PaginatedPosts> {
  return fetchJson<PaginatedPosts>(`${API_BASE}/api/posts/community/${communityId}?page=${page}&size=${size}`);
}

export async function listUserPosts(userId: string, page = 0, size = 20): Promise<PaginatedPosts> {
  return fetchJson<PaginatedPosts>(`${API_BASE}/api/posts/user/${userId}?page=${page}&size=${size}`);
}

export async function searchPosts(query: string, page = 0, size = 20): Promise<PaginatedPosts> {
  return fetchJson<PaginatedPosts>(`${API_BASE}/api/posts/search?query=${encodeURIComponent(query)}&page=${page}&size=${size}`);
}

export async function listStickiedPosts(communityId?: string): Promise<FeedPost[]> {
  const qs = communityId ? `?communityId=${communityId}` : "";
  return fetchJson<FeedPost[]>(`${API_BASE}/api/posts/stickied${qs}`);
}

export async function listPostsMedia(
  type: "ALL" | "IMAGE" | "VIDEO" = "ALL",
  page = 0,
  size = 20
): Promise<PaginatedPosts> {
  return fetchJson<PaginatedPosts>(
    `${API_BASE}/api/posts/media?type=${type}&page=${page}&size=${size}`
  );
}

export async function recordPostView(postId: string): Promise<void> {
  await fetchJson<void>(`${API_BASE}/api/posts/${postId}/view`, {
    method: "POST",
  });
}

export async function getRelatedPosts(postId: string, size = 10): Promise<FeedPost[]> {
  return fetchJson<FeedPost[]>(
    `${API_BASE}/api/posts/${postId}/related?size=${size}`
  );
}
