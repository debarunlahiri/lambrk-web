export type NotificationType =
  | "COMMENT_REPLY"
  | "POST_LIKE"
  | "COMMENT_LIKE"
  | "POST_MENTION"
  | "COMMENT_MENTION"
  | "USER_FOLLOW"
  | "FRIEND_REQUEST"
  | "FRIEND_REQUEST_ACCEPTED"
  | "COMMUNITY_INVITE"
  | "MODERATOR_ACTION"
  | "SYSTEM_ANNOUNCEMENT"
  | "CONTENT_MODERATION"
  | string;

export interface NotificationResponse {
  id: string;
  type: NotificationType;
  recipientId: string;
  title: string;
  message: string;
  relatedPostId: string | null;
  relatedPostTitle: string | null;
  relatedCommentId: string | null;
  relatedCommentPreview: string | null;
  relatedUserId: string | null;
  relatedUsername: string | null;
  actionUrl: string | null;
  actionText: string | null;
  isRead: boolean;
  createdAt: string;
  readAt: string | null;
}

export interface PaginatedNotifications {
  content: NotificationResponse[];
  totalElements: number;
  totalPages: number;
  size: number;
  number: number;
  first: boolean;
  last: boolean;
  numberOfElements: number;
  empty: boolean;
}

export interface CreateNotificationRequest {
  type: NotificationType;
  recipientId: string;
  title: string;
  message: string;
  relatedPostId?: string | null;
  relatedCommentId?: string | null;
  relatedUserId?: string | null;
  actionUrl?: string | null;
  actionText?: string | null;
  isRead?: boolean;
}
