export interface UserProfile {
  id: string;
  username: string;
  displayName: string;
  bio: string | null;
  location: string | null;
  website: string | null;
  avatarUrl: string | null;
  headerImageUrl: string | null;
  isActive: boolean;
  isVerified: boolean;
  karma: number;
  createdAt: string;
  updatedAt?: string;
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

export interface UserPrivacySettings {
  userId: string;
  privateAccount: boolean;
  hideFollowerCount: boolean;
  hideFollowingCount: boolean;
  hideFollowerList: boolean;
  hideFollowingList: boolean;
  hideAddFriendButton: boolean;
  hideFollowButton: boolean;
  hideFromMutualList: boolean;
  messageButtonEnabled: boolean;
  updatedAt: string;
}

export type UpdateUserPrivacySettings = Partial<Omit<UserPrivacySettings, "userId" | "updatedAt">>;

export interface FriendRequestResponse {
  id: string;
  requester: UserProfile;
  addressee: UserProfile;
  status: "PENDING" | "ACCEPTED" | "DECLINED" | "CANCELLED" | "REMOVED" | "BLOCKED" | string;
  source: string | null;
  requestMessage: string | null;
  createdAt: string;
  respondedAt: string | null;
}

export interface PaginatedUsers {
  content: UserProfile[];
  totalElements: number;
  totalPages: number;
  size: number;
  number: number;
  first: boolean;
  last: boolean;
  numberOfElements: number;
  empty: boolean;
}

export interface UpdateUserRequest {
  displayName?: string;
  bio?: string | null;
  location?: string | null;
  website?: string | null;
  avatarUrl?: string | null;
  headerImageUrl?: string | null;
}
