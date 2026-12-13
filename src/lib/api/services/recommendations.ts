import { API_BASE, fetchJson } from "../client";
import type { RecommendationResponse } from "../types/recommendation";

export async function getRecommendations(params?: {
  userId?: string;
  type?: string;
  limit?: number;
  excludeCommunities?: string[];
  excludeUsers?: string[];
  includeNSFW?: boolean;
  includeOver18?: boolean;
  contextCommunityId?: string | null;
  contextPostId?: string | null;
}): Promise<RecommendationResponse> {
  return fetchJson<RecommendationResponse>(`${API_BASE}/api/recommendations`, {
    method: "POST",
    body: JSON.stringify({
      userId: params?.userId,
      type: params?.type || "POSTS",
      limit: params?.limit || 20,
      excludeCommunities: params?.excludeCommunities || [],
      excludeUsers: params?.excludeUsers || [],
      includeNSFW: params?.includeNSFW ?? false,
      includeOver18: params?.includeOver18 ?? false,
      contextCommunityId: params?.contextCommunityId ?? null,
      contextPostId: params?.contextPostId ?? null,
    }),
  });
}

export async function getRecommendedPosts(userId: string, limit = 20): Promise<RecommendationResponse> {
  return fetchJson<RecommendationResponse>(
    `${API_BASE}/api/recommendations/posts/${userId}?limit=${limit}`
  );
}

export async function getRecommendedCommunities(userId: string, limit = 20): Promise<RecommendationResponse> {
  return fetchJson<RecommendationResponse>(
    `${API_BASE}/api/recommendations/communities/${userId}?limit=${limit}`
  );
}

export async function getRecommendedUsers(userId: string, limit = 20): Promise<RecommendationResponse> {
  return fetchJson<RecommendationResponse>(
    `${API_BASE}/api/recommendations/users/${userId}?limit=${limit}`
  );
}

export async function getContextualRecommendations(
  userId: string,
  params?: {
    type?: string;
    limit?: number;
    contextCommunityId?: string;
    contextPostId?: string;
  }
): Promise<RecommendationResponse> {
  const qs = new URLSearchParams();
  if (params?.type) qs.set("type", params.type);
  if (params?.limit) qs.set("limit", String(params.limit));
  if (params?.contextCommunityId) qs.set("contextCommunityId", String(params.contextCommunityId));
  if (params?.contextPostId) qs.set("contextPostId", String(params.contextPostId));
  return fetchJson<RecommendationResponse>(
    `${API_BASE}/api/recommendations/context/${userId}?${qs.toString()}`
  );
}

export async function getTrendingRecommendations(
  type = "posts",
  limit = 20
): Promise<RecommendationResponse> {
  return fetchJson<RecommendationResponse>(
    `${API_BASE}/api/recommendations/trending?type=${type}&limit=${limit}`
  );
}
