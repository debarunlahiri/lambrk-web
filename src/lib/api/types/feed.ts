import type { FeedPost } from "./post";

export interface FeedUserSuggestion {
  id: number;
  username: string;
  displayName: string;
  avatarUrl: string | null;
  reason: string;
}

export interface FeedAlgorithmInfo {
  sortMethod: string;
  timeDecayFactor: number;
  freshnessHours: number;
  factorsConsidered: string[];
  processingTimeMs: number;
}

export interface FeedResponse {
  posts: FeedPost[];
  suggestedUsers: FeedUserSuggestion[];
  algorithmInfo: FeedAlgorithmInfo;
  totalAvailable: number;
  hasMore: boolean;
}
