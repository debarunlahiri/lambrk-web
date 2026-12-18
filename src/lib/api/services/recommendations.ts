import { getFeed } from "./feed";
import { listTrendingCommunities } from "./communities";
import type { RecommendationResponse } from "../types/recommendation";
export async function getRecommendations(params?: {
  userId?: string;
  type?: string;
  limit?: number;
  [key: string]: unknown;
}): Promise<RecommendationResponse> {
  const type = (params?.type || "posts").toLowerCase();
  const [feed, groups] = await Promise.all([
    type === "communities"
      ? Promise.resolve({ posts: [] })
      : getFeed({ limit: params?.limit || 20, sortBy: "top" }),
    type === "communities"
      ? listTrendingCommunities(0, params?.limit || 12)
      : Promise.resolve({ content: [] }),
  ]);
  return {
    type,
    posts: feed.posts,
    communities: groups.content,
    users: [],
    comments: [],
    explanation: "Popular in the community",
    confidence: 0,
    factors: [],
  };
}
export const getRecommendedPosts = (userId: string, limit = 20) =>
  getRecommendations({ userId, limit });
export const getRecommendedCommunities = (userId: string, limit = 12) =>
  getRecommendations({ userId, limit, type: "communities" });
export const getTrendingRecommendations = (type = "posts", limit = 20) =>
  getRecommendations({ type, limit });
