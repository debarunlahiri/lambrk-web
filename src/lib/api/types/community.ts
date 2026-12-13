import type { Category } from "./category";

export interface Community {
  id: string;
  name: string;
  title: string;
  description: string;
  sidebarText: string;
  headerImageUrl: string | null;
  iconImageUrl: string | null;
  isPublic: boolean;
  isRestricted: boolean;
  isOver18: boolean;
  memberCount: number;
  subscriberCount: number;
  activeUserCount: number;
  createdBy: {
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
  createdAt: string;
  updatedAt: string;
  isUserSubscribed: boolean;
  isUserModerator: boolean;
  categories: Category[];
}

export interface PaginatedCommunities {
  content: Community[];
  totalElements: number;
  totalPages: number;
  size: number;
  number: number;
  first: boolean;
  last: boolean;
  numberOfElements: number;
  empty: boolean;
}
