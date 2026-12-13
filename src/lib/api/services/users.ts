import { API_BASE, fetchJson } from "../client";
import type { FriendRequestResponse, PaginatedUsers, UpdateUserPrivacySettings, UpdateUserRequest, UserPrivacySettings, UserProfile } from "../types/user";

export async function getUser(userId: string): Promise<UserProfile> {
  return fetchJson<UserProfile>(`${API_BASE}/api/users/${userId}`);
}

export async function getUserByUsername(username: string): Promise<UserProfile> {
  return fetchJson<UserProfile>(`${API_BASE}/api/users/username/${username}`);
}

export async function getCurrentUser(): Promise<UserProfile> {
  return fetchJson<UserProfile>(`${API_BASE}/api/users/me`);
}

export async function getUserPrivacySettings(): Promise<UserPrivacySettings> {
  return fetchJson<UserPrivacySettings>(`${API_BASE}/api/users/me/privacy`);
}

export async function updateUserPrivacySettings(
  data: UpdateUserPrivacySettings
): Promise<UserPrivacySettings> {
  return fetchJson<UserPrivacySettings>(`${API_BASE}/api/users/me/privacy`, {
    method: "PUT",
    body: JSON.stringify(data),
  });
}

export async function listTopUsers(page = 0, size = 20): Promise<PaginatedUsers> {
  return fetchJson<PaginatedUsers>(`${API_BASE}/api/users/top?page=${page}&size=${size}`);
}

export async function searchActiveUsers(query: string, page = 0, size = 20): Promise<PaginatedUsers> {
  return fetchJson<PaginatedUsers>(
    `${API_BASE}/api/users/search?query=${encodeURIComponent(query)}&page=${page}&size=${size}`
  );
}

function userPageUrl(path: string, page = 0, size = 20): string {
  return `${API_BASE}${path}?page=${page}&size=${size}`;
}

export async function followUser(userId: string, source = "profile"): Promise<void> {
  const qs = source ? `?source=${encodeURIComponent(source)}` : "";
  await fetchJson<void>(`${API_BASE}/api/users/${userId}/follow${qs}`, {
    method: "POST",
  });
}

export async function unfollowUser(userId: string): Promise<void> {
  await fetchJson<void>(`${API_BASE}/api/users/${userId}/follow`, {
    method: "DELETE",
  });
}

export async function listUserFollowers(userId: string, page = 0, size = 20): Promise<PaginatedUsers> {
  return fetchJson<PaginatedUsers>(userPageUrl(`/api/users/${userId}/followers`, page, size));
}

export async function listUserFollowing(userId: string, page = 0, size = 20): Promise<PaginatedUsers> {
  return fetchJson<PaginatedUsers>(userPageUrl(`/api/users/${userId}/following`, page, size));
}

export async function listUserFriends(userId: string, page = 0, size = 20): Promise<PaginatedUsers> {
  return fetchJson<PaginatedUsers>(userPageUrl(`/api/users/${userId}/friends`, page, size));
}

export async function getUserSocialStats(userId: string): Promise<{
  followerCount: number;
  followingCount: number;
  friendCount: number;
}> {
  return fetchJson(`${API_BASE}/api/users/${userId}/social-stats`);
}

export async function sendFriendRequest(
  userId: string,
  data: { source?: string; message?: string } = { source: "profile" }
): Promise<FriendRequestResponse> {
  return fetchJson<FriendRequestResponse>(`${API_BASE}/api/users/${userId}/friend-request`, {
    method: "POST",
    body: JSON.stringify({
      source: data.source ?? "profile",
      message: data.message,
    }),
  });
}

export async function acceptFriendRequest(userId: string): Promise<FriendRequestResponse> {
  return fetchJson<FriendRequestResponse>(`${API_BASE}/api/users/${userId}/friend-request/accept`, {
    method: "POST",
  });
}

export async function declineFriendRequest(userId: string): Promise<FriendRequestResponse> {
  return fetchJson<FriendRequestResponse>(`${API_BASE}/api/users/${userId}/friend-request/decline`, {
    method: "POST",
  });
}

export async function cancelFriendRequest(userId: string): Promise<void> {
  await fetchJson<void>(`${API_BASE}/api/users/${userId}/friend-request`, {
    method: "DELETE",
  });
}

export async function removeFriend(userId: string): Promise<void> {
  await fetchJson<void>(`${API_BASE}/api/users/${userId}/friend`, {
    method: "DELETE",
  });
}

export async function listIncomingFriendRequests(page = 0, size = 20): Promise<{
  content: FriendRequestResponse[];
  totalElements: number;
  totalPages: number;
  size: number;
  number: number;
  first: boolean;
  last: boolean;
  numberOfElements: number;
  empty: boolean;
}> {
  return fetchJson(`${API_BASE}/api/users/me/friend-requests/incoming?page=${page}&size=${size}`);
}

export async function listOutgoingFriendRequests(page = 0, size = 20): Promise<{
  content: FriendRequestResponse[];
  totalElements: number;
  totalPages: number;
  size: number;
  number: number;
  first: boolean;
  last: boolean;
  numberOfElements: number;
  empty: boolean;
}> {
  return fetchJson(`${API_BASE}/api/users/me/friend-requests/outgoing?page=${page}&size=${size}`);
}

export async function deleteUserAccount(userId: string): Promise<void> {
  await fetchJson<void>(`${API_BASE}/api/users/${userId}`, {
    method: "DELETE",
  });
}

export async function updateUserProfile(data: UpdateUserRequest): Promise<UserProfile> {
  return fetchJson<UserProfile>(`${API_BASE}/api/users/me`, {
    method: "PUT",
    body: JSON.stringify(data),
  });
}
