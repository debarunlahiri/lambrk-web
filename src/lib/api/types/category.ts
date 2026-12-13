export interface Category {
  id: string;
  name: string;
  description: string | null;
  iconUrl: string | null;
  imageUrl: string | null;
  color: string | null;
  slug: string;
  sortOrder: number;
  communityCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface PaginatedCategories {
  content: Category[];
  totalElements: number;
  totalPages: number;
}
