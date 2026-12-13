import { API_BASE, fetchJson } from "../client";
import type { ChatMessageResponse, ConversationResponse, PaginatedConversations, PaginatedMessages, SendMessageRequest } from "../types/message";

export async function getConversations(page = 0, size = 20): Promise<PaginatedConversations> {
  return fetchJson<PaginatedConversations>(
    `${API_BASE}/api/messages/conversations?page=${page}&size=${size}`
  );
}

export async function openConversation(username: string): Promise<ConversationResponse> {
  return fetchJson<ConversationResponse>(
    `${API_BASE}/api/messages/conversations/${encodeURIComponent(username)}`
  );
}

export async function getMessages(
  conversationId: string,
  page = 0,
  size = 30
): Promise<PaginatedMessages> {
  return fetchJson<PaginatedMessages>(
    `${API_BASE}/api/messages/${encodeURIComponent(conversationId)}?page=${page}&size=${size}`
  );
}

export async function sendMessage(data: SendMessageRequest): Promise<ChatMessageResponse> {
  return fetchJson<ChatMessageResponse>(`${API_BASE}/api/messages`, {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export async function markMessageRead(messageId: string): Promise<ChatMessageResponse> {
  return fetchJson<ChatMessageResponse>(`${API_BASE}/api/messages/${messageId}/read`, {
    method: "PUT",
  });
}

export async function deleteMessage(messageId: string): Promise<ChatMessageResponse> {
  return fetchJson<ChatMessageResponse>(`${API_BASE}/api/messages/${messageId}`, {
    method: "DELETE",
  });
}

export async function getUnreadMessageCount(): Promise<number> {
  return fetchJson<number>(`${API_BASE}/api/messages/unread/count`);
}
