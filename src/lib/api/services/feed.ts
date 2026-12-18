import { nodeRequest, apiPath } from "../node";
import { mapNodePost } from "../adapters";
import type { NodePost } from "../node-types";
import type { FeedResponse } from "../types/feed";

export async function getFeed(params?: {
  limit?: number;
  sortBy?: string;
  cursor?: string;
  includeNsfw?: boolean;
  fromFollowingOnly?: boolean;
  timeDecayFactor?: number;
}): Promise<FeedResponse> {
  const sort = ["new", "top"].includes(params?.sortBy || "")
    ? params!.sortBy
    : "hot";
  const data = await nodeRequest<{
    posts: NodePost[];
    nextCursor: string | null;
    hasMore: boolean;
  }>(
    apiPath("/api/posts/feed", {
      sort,
      limit: params?.limit || 20,
      cursor: params?.cursor,
    }),
  );
  return {
    posts: data.posts.map(mapNodePost),
    nextCursor: data.nextCursor,
    hasMore: data.hasMore,
    suggestedUsers: [],
    totalAvailable: data.posts.length,
    algorithmInfo: {
      sortMethod: sort || "hot",
      timeDecayFactor: 0,
      freshnessHours: 0,
      factorsConsidered: [],
      processingTimeMs: 0,
    },
  };
}
