import { apiPath, cursorPage, nodeMutation, nodeRequest } from "../node";
import { mapNodeNotification } from "../adapters";
import type { NodeNotification } from "../node-types";
import type { NotificationResponse } from "../types/notification";
export const listNotifications = (page = 0, size = 20) =>
  cursorPage<NodeNotification, NotificationResponse>(
    "/api/notifications",
    "notifications",
    mapNodeNotification,
    page,
    size,
  );
export const listUnreadNotifications = (page = 0, size = 20) =>
  cursorPage<NodeNotification, NotificationResponse>(
    apiPath("/api/notifications", { unreadOnly: "true" }),
    "notifications",
    mapNodeNotification,
    page,
    size,
  );
export async function markNotificationRead(id: string) {
  await nodeMutation(`/api/notifications/${encodeURIComponent(id)}/read`);
}
export async function markAllNotificationsRead() {
  await nodeMutation("/api/notifications/read-all");
}
export async function deleteNotification(id: string) {
  await nodeMutation(
    `/api/notifications/${encodeURIComponent(id)}`,
    undefined,
    "DELETE",
  );
}
export async function deleteAllNotifications() {
  await nodeMutation("/api/notifications", undefined, "DELETE");
}
export async function getUnreadNotificationCount() {
  return (
    await nodeRequest<{ count: number }>("/api/notifications/unread-count")
  ).count;
}
