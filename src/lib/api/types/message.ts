export type MessageType = "TEXT" | "IMAGE" | "VIDEO" | "FILE" | "SYSTEM";

export interface ChatMessageResponse {
  id: string;
  conversationId: string;
  senderId: string;
  senderUsername: string;
  senderAvatarUrl: string | null;
  recipientId: string;
  recipientUsername: string;
  content: string | null;
  messageType: MessageType;
  attachmentUrl: string | null;
  attachmentType: string | null;
  isRead: boolean;
  readAt: string | null;
  isDeleted: boolean;
  createdAt: string;
}

export interface ConversationResponse {
  id: string;
  conversationId: string;
  otherParticipantId: string;
  otherParticipantUsername: string;
  lastMessage: string | null;
  lastMessageSenderId: string | null;
  lastMessageAt: string | null;
  unreadCount: number;
  createdAt: string;
}

export interface PaginatedConversations {
  content: ConversationResponse[];
  totalElements: number;
  totalPages: number;
  size: number;
  number: number;
  first: boolean;
  last: boolean;
  numberOfElements: number;
  empty: boolean;
}

export interface PaginatedMessages {
  content: ChatMessageResponse[];
  totalElements: number;
  totalPages: number;
  size: number;
  number: number;
  first: boolean;
  last: boolean;
  numberOfElements: number;
  empty: boolean;
}

export interface SendMessageRequest {
  recipientUsername: string;
  content: string;
  messageType?: MessageType;
  attachmentUrl?: string | null;
  attachmentType?: string | null;
}
