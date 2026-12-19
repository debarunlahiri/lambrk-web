export interface PostMedia {
  id: string;
  url: string;
  thumbnailUrl: string | null;
  type: string;
  mimeType: string;
  fileSize?: number;
  altText?: string | null;
}

export interface FeedPost {
  isLoopMix?: boolean;
  durationMs?: number | null;
  id: string;
  title: string | null;
  content: string;
  url: string | null;
  postType: string;
  thumbnailUrl: string | null;
  flairText: string | null;
  flairCssClass: string | null;
  isSpoiler: boolean;
  isStickied: boolean;
  isLocked: boolean;
  isArchived: boolean;
  isOver18: boolean;
  score: number;
  likeCount: number;
  dislikeCount: number;
  commentCount: number;
  /** For the short share link; missing on very old cached posts. */
  shortCode?: string | null;
  viewCount: number;
  repostCount?: number;
  awardCount: number;
  author: {
    id: string;
    username: string;
    displayName: string;
    bio?: string | null;
    avatarUrl: string | null;
    isActive?: boolean;
    isVerified: boolean;
    karma: number;
    createdAt: string;
    updatedAt?: string;
  };
  community: {
    id: string;
    name: string;
    title: string;
    description?: string;
    sidebarText?: string | null;
    headerImageUrl?: string | null;
    iconImageUrl: string | null;
    isPublic?: boolean;
    isRestricted?: boolean;
    isOver18?: boolean;
    memberCount?: number;
    subscriberCount?: number;
    activeUserCount?: number;
  } | null;
  media?: PostMedia[];
  createdAt: string;
  updatedAt: string;
  archivedAt: string | null;
  editedAt?: string | null;
  userVote: string | null;
  userSaved?: boolean;
}

export interface PaginatedPosts {
  content: FeedPost[];
  totalElements?: number;
  totalPages?: number;
  size?: number;
  number?: number;
  first?: boolean;
  last?: boolean;
  numberOfElements?: number;
  empty?: boolean;
  page?: {
    size: number;
    number: number;
    totalElements: number;
    totalPages: number;
  };
}

export interface CreatePostRequest {
  title?: string | null;
  content: string;
  url?: string | null;
  postType?: string;
  flairText?: string | null;
  flairCssClass?: string | null;
  isSpoiler?: boolean;
  isOver18?: boolean;
  communityId?: string | null;
  mediaIds?: string[];
}
