import {
  API_BASE,
  getToken,
  ApiError,
  refreshAccess,
  sessionOwner,
} from "../client";
import { apiPath, nodeMutation, nodeRequest, nodeUpload } from "../node";
import type { NodeUser } from "../node-types";

export interface ChatConversation {
  id: string;
  isGroup: boolean;
  title: string | null;
  members: NodeUser[];
  lastMessage: string | null;
  lastMessageMine: boolean;
  lastMessageAt: string | null;
  unreadCount: number;
  muted: boolean;
}
export interface ChatMessage {
  id: string;
  conversationId: string;
  sender: NodeUser;
  type: string;
  content: string;
  fileUrl: string | null;
  fileName: string | null;
  mimeType: string | null;
  fileSize: number | null;
  latitude: number | null;
  longitude: number | null;
  liveUntil: string | null;
  locationUpdatedAt: string | null;
  editedAt: string | null;
  forwarded: boolean;
  replyTo: {
    id: string;
    senderUsername: string;
    text: string;
    type: string;
    imageUrl: string | null;
  } | null;
  reactions: { emoji: string; count: number; mine: boolean }[];
  isDeleted: boolean;
  isRead: boolean;
  createdAt: string;
}
export interface ChatPage {
  messages: ChatMessage[];
  nextCursor: string | null;
  hasMore: boolean;
  typing: string[];
}
export interface ChatPerson extends NodeUser {
  relation?: string | null;
}

export async function getInbox(signal?: AbortSignal) {
  return (
    await nodeRequest<{ conversations: ChatConversation[] }>(
      "/api/conversations",
      { signal },
    )
  ).conversations;
}
export async function getConversation(id: string) {
  return (
    await nodeRequest<{ conversation: ChatConversation }>(
      `/api/conversations/${encodeURIComponent(id)}`,
    )
  ).conversation;
}
export async function startDirect(username: string) {
  return (
    await nodeMutation<{ conversation: ChatConversation }>(
      "/api/conversations/direct",
      { username },
    )
  ).conversation;
}
export async function startGroup(usernames: string[], title: string) {
  return (
    await nodeMutation<{ conversation: ChatConversation }>(
      "/api/conversations/group",
      { usernames, title },
    )
  ).conversation;
}
export async function getChatPeople(query = "") {
  return (
    await nodeRequest<{ people: ChatPerson[] }>(
      apiPath("/api/conversations/people", { q: query }),
    )
  ).people;
}
/** End-to-end encrypted messages open only in the Android app: say so instead of showing the locked text. */
const readable = (m: ChatMessage): ChatMessage =>
  m.content?.startsWith("e2ee1:")
    ? {
        ...m,
        type: "TEXT",
        content: "Encrypted message. Open it in the Lambrk Android app.",
        fileUrl: null,
        fileName: null,
        mimeType: null,
        fileSize: null,
      }
    : m;

export async function getChatMessages(
  id: string,
  cursor?: string,
  signal?: AbortSignal,
) {
  const page = await nodeRequest<ChatPage>(
    apiPath(`/api/conversations/${encodeURIComponent(id)}/messages`, {
      cursor,
      limit: 30,
    }),
    { signal },
  );
  return { ...page, messages: page.messages.map(readable) };
}
export async function sendChatText(
  id: string,
  content: string,
  replyTo?: string,
) {
  return (
    await nodeMutation<{ message: ChatMessage }>(
      `/api/conversations/${encodeURIComponent(id)}/messages`,
      { content, replyTo },
    )
  ).message;
}
export async function sendChatAttachment(
  id: string,
  file: File,
  signal?: AbortSignal,
) {
  if (file.size > 50 * 1024 * 1024)
    throw new Error("Choose a file under 50 MB.");
  const body = new FormData();
  body.append("file", file);
  return (
    await nodeUpload<{ message: ChatMessage }>(
      `/api/conversations/${encodeURIComponent(id)}/attachments`,
      body,
      signal,
    )
  ).message;
}
export async function getUnreadMessageCount() {
  return (
    await nodeRequest<{ count: number }>("/api/conversations/unread-count")
  ).count;
}
export const readChat = (id: string) =>
  nodeMutation(`/api/conversations/${encodeURIComponent(id)}/read`);
export const setChatTyping = (id: string, typing: boolean) =>
  nodeMutation(`/api/conversations/${encodeURIComponent(id)}/typing`, {
    typing,
  });
export const editChatMessage = (id: string, content: string) =>
  nodeMutation(
    `/api/conversations/messages/${encodeURIComponent(id)}`,
    { content },
    "PATCH",
  );
export const deleteChatMessage = (id: string) =>
  nodeMutation(
    `/api/conversations/messages/${encodeURIComponent(id)}`,
    undefined,
    "DELETE",
  );
export const hideChatMessage = (id: string) =>
  nodeMutation(`/api/conversations/messages/${encodeURIComponent(id)}/hide`);
export const reactChatMessage = (id: string, emoji: string | null) =>
  nodeMutation(`/api/conversations/messages/${encodeURIComponent(id)}/react`, {
    emoji,
  });
export const forwardChatMessage = (id: string, conversationIds: string[]) =>
  nodeMutation(
    `/api/conversations/messages/${encodeURIComponent(id)}/forward`,
    { conversationIds },
  );
export const muteChat = (id: string, muted: boolean) =>
  nodeMutation(`/api/conversations/${encodeURIComponent(id)}/mute`, { muted });
export const clearChat = (id: string) =>
  nodeMutation(`/api/conversations/${encodeURIComponent(id)}/clear`);
export const leaveGroup = (id: string) =>
  nodeMutation(
    `/api/conversations/${encodeURIComponent(id)}/members/me`,
    undefined,
    "DELETE",
  );
export async function getChatMedia(id: string) {
  return (
    await nodeRequest<{ messages: ChatMessage[] }>(
      `/api/conversations/${encodeURIComponent(id)}/media`,
    )
  ).messages;
}
export async function shareChatLocation(
  id: string,
  latitude: number,
  longitude: number,
  liveMinutes?: number,
) {
  return (
    await nodeMutation<{ message: ChatMessage }>(
      `/api/conversations/${encodeURIComponent(id)}/location`,
      { latitude, longitude, liveMinutes },
    )
  ).message;
}
export const updateLiveLocation = (
  id: string,
  latitude: number,
  longitude: number,
) =>
  nodeMutation(
    `/api/conversations/messages/${encodeURIComponent(id)}/location`,
    { latitude, longitude },
    "PATCH",
  );
export const stopLiveLocation = (id: string) =>
  nodeMutation(
    `/api/conversations/messages/${encodeURIComponent(id)}/stop-live`,
  );

/** Attachments require the bearer token; never expose it in a URL or query string. */
export async function fetchChatFile(
  messageId: string,
  signal?: AbortSignal,
): Promise<Blob> {
  const owner = sessionOwner();
  const request = () =>
    fetch(
      `${API_BASE}/api/conversations/files/${encodeURIComponent(messageId)}`,
      { signal, headers: { Authorization: `Bearer ${getToken() || ""}` } },
    );
  let response = await request();
  if (response.status === 401) {
    if (
      owner === sessionOwner() &&
      (await refreshAccess()) &&
      owner === sessionOwner()
    )
      response = await request();
  }
  if (!response.ok)
    throw new ApiError({
      status: response.status,
      detail: "Could not download this attachment.",
    });
  return response.blob();
}
