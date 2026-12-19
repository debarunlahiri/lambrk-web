export interface NodeUser {
  id: string;
  username: string;
  displayName?: string | null;
  avatarUrl?: string | null;
  coverUrl?: string | null;
  bio?: string | null;
  location?: string | null;
  website?: string | null;
  karma?: number;
  createdAt?: string;
  updatedAt?: string;
  isBanned?: boolean;
  postCount?: number;
  followerCount?: number;
  followingCount?: number;
  isFollowedByMe?: boolean;
  hasRecoveryToken?: boolean;
}

export interface NodeCommunity {
  id: string;
  name: string;
  displayName?: string | null;
  description?: string | null;
  iconUrl?: string | null;
  creator?: NodeUser;
  creatorId?: string;
  memberCount?: number;
  postCount?: number;
  isPublic?: boolean;
  isUserSubscribed?: boolean;
  createdAt?: string;
}

export interface NodePost {
  id: string;
  shortCode?: string | null;
  imageUrl?: string | null;
  videoUrl?: string | null;
  thumbnailUrl?: string | null;
  caption?: string | null;
  altText?: string | null;
  mediaType?: string;
  isGif?: boolean;
  isLoopMix?: boolean;
  durationMs?: number | null;
  upvotes?: number;
  downvotes?: number;
  netScore?: number;
  commentCount?: number;
  createdAt: string;
  user: NodeUser;
  community?: NodeCommunity | null;
  extraMedia?: {
    url: string;
    mediaType: string;
    thumbnailUrl?: string | null;
  }[];
  userVote?: number | string | null;
  isSaved?: boolean;
  savedAt?: string;
}

export interface NodeComment {
  id: string;
  content: string;
  imageUrl?: string | null;
  postId?: string;
  parentId?: string | null;
  upvotes?: number;
  downvotes?: number;
  netScore?: number;
  depth?: number;
  isDeleted?: boolean;
  createdAt: string;
  user: NodeUser;
  userVote?: number | string | null;
}

export interface NodeNotification {
  id: string;
  type: string;
  content: string;
  postId?: string | null;
  commentId?: string | null;
  actorUsername?: string | null;
  actorAvatarUrl?: string | null;
  conversationId?: string | null;
  isRead: boolean;
  createdAt: string;
}
