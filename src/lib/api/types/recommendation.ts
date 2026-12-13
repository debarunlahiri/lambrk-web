import type { ApiComment } from "./comment";
import type { Community } from "./community";
import type { FeedPost } from "./post";

export interface RecommendationUser {
  id: string;
  username: string;
  displayName: string;
  bio: string | null;
  avatarUrl: string | null;
  isVerified: boolean;
  karma: number;
  createdAt: string;
}

export interface RecommendationResponse {
  type: string;
  posts: FeedPost[];
  communities: Community[];
  users: RecommendationUser[];
  comments: ApiComment[];
  explanation: string;
  confidence: number;
  factors: string[];
}
