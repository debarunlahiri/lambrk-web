export interface ApiComment {
  imageUrl?: string | null;
  id: string;
  content: string;
  flairText: string | null;
  isEdited: boolean;
  isDeleted: boolean;
  isRemoved: boolean;
  isCollapsed: boolean;
  isStickied: boolean;
  score: number;
  likeCount: number;
  dislikeCount: number;
  replyCount: number;
  awardCount: number;
  depthLevel: number;
  author: {
    id: string;
    username: string;
    displayName: string;
    bio: string | null;
    avatarUrl: string | null;
    isActive: boolean;
    isVerified: boolean;
    karma: number;
    createdAt: string;
    updatedAt: string;
  };
  postId: string;
  parentId: string | null;
  replies: ApiComment[];
  createdAt: string;
  updatedAt: string;
  editedAt: string | null;
  userVote: string | null;
}

export interface PaginatedComments {
  content: ApiComment[];
  totalElements: number;
  totalPages: number;
  size: number;
  number: number;
  first: boolean;
  last: boolean;
  numberOfElements: number;
  empty: boolean;
}
