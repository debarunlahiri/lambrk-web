import type { ApiComment } from "./comment";
import type { Community } from "./community";
import type { FeedPost } from "./post";

export interface SearchMetadata {
  query: string;
  type: string;
  sort: string;
  timeFilter: string;
  totalResults: number;
  pageNumber: number;
  pageSize: number;
  totalPages: number;
  searchTimeMs: number;
  suggestions: string[];
}

export interface SearchUser {
  id: string;
  username: string;
  displayName: string;
  avatarUrl: string | null;
  headerImageUrl?: string | null;
  location?: string | null;
  website?: string | null;
  isVerified: boolean;
  karma: number;
  bio: string | null;
  createdAt: string;
  followedByCurrentUser?: boolean;
  followingCurrentUser?: boolean;
  friend?: boolean;
  friendshipStatus?: string | null;
  followerCount?: number;
  followingCount?: number;
  friendCount?: number;
  privateAccount?: boolean;
  canViewFollowerCount?: boolean;
  canViewFollowingCount?: boolean;
  canViewFollowerList?: boolean;
  canViewFollowingList?: boolean;
  canShowAddFriendButton?: boolean;
  canShowFollowButton?: boolean;
  canShowInMutualLists?: boolean;
  messageButtonEnabled?: boolean;
}

export interface SearchResponse {
  posts: FeedPost[];
  comments: ApiComment[];
  users: SearchUser[];
  communities: Community[];
  metadata: SearchMetadata;
}
