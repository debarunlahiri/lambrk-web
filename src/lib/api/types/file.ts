export type FileType =
  | "POST_IMAGE"
  | "POST_VIDEO"
  | "AVATAR"
  | "COMMUNITY_BANNER"
  | "COMMUNITY_ICON"
  | "PROFILE_IMAGE"
  | "COVER_IMAGE";

export interface ApiFile {
  fileId: string;
  fileName: string;
  originalFileName: string;
  fileUrl: string;
  thumbnailUrl: string | null;
  type: FileType;
  fileSize: number;
  mimeType: string;
  description: string | null;
  isPublic: boolean;
  isNSFW: boolean;
  altText: string | null;
  uploadedBy: string;
  uploadedAt: string;
  checksum: string;
}

export interface PaginatedFiles {
  content: ApiFile[];
  totalElements: number;
  totalPages: number;
  size: number;
  number: number;
  first: boolean;
  last: boolean;
  numberOfElements: number;
  empty: boolean;
}

export interface FileUpdateRequest {
  type?: FileType;
  fileName?: string;
  description?: string;
  isPublic?: boolean;
  isNSFW?: boolean;
  altText?: string;
}

export interface FileStats {
  totalFiles: number;
  totalSize: number;
  imageCount: number;
  videoCount: number;
  avatarCount: number;
}
