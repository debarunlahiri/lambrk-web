import { API_BASE, fetchJson } from "../client";
import type { CreateNotificationRequest, NotificationResponse, NotificationType, PaginatedNotifications } from "../types/notification";

export async function createNotification(data: CreateNotificationRequest): Promise<NotificationResponse> {
  return fetchJson<NotificationResponse>(`${API_BASE}/api/notifications`, {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export async function listNotifications(page = 0, size = 20): Promise<PaginatedNotifications> {
  return fetchJson<PaginatedNotifications>(
    `${API_BASE}/api/notifications?page=${page}&size=${size}`
  );
}

export async function listUnreadNotifications(page = 0, size = 20): Promise<PaginatedNotifications> {
  return fetchJson<PaginatedNotifications>(
    `${API_BASE}/api/notifications/unread?page=${page}&size=${size}`
  );
}

export async function listNotificationsByType(
  type: NotificationType,
  page = 0,
  size = 20
): Promise<PaginatedNotifications> {
  return fetchJson<PaginatedNotifications>(
    `${API_BASE}/api/notifications/type/${encodeURIComponent(type)}?page=${page}&size=${size}`
  );
}

export async function markNotificationRead(notificationId: string): Promise<void> {
  await fetchJson<void>(`${API_BASE}/api/notifications/${notificationId}/read`, {
    method: "PUT",
  });
}

export async function markAllNotificationsRead(): Promise<void> {
  await fetchJson<void>(`${API_BASE}/api/notifications/read-all`, {
    method: "PUT",
  });
}

export async function deleteNotification(notificationId: string): Promise<void> {
  await fetchJson<void>(`${API_BASE}/api/notifications/${notificationId}`, {
    method: "DELETE",
  });
}

export async function deleteAllNotifications(): Promise<void> {
  await fetchJson<void>(`${API_BASE}/api/notifications`, {
    method: "DELETE",
  });
}

export async function getUnreadNotificationCount(): Promise<number> {
  return fetchJson<number>(`${API_BASE}/api/notifications/count/unread`);
}
