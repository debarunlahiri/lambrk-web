import {
  apiPath,
  cursorPage,
  nodeMutation,
  nodeRequest,
  pageResult,
} from "../node";
import { mapNodeUser } from "../adapters";
import type { NodeUser } from "../node-types";
import type { UpdateUserRequest, UserProfile } from "../types/user";

export async function getUserByUsername(username: string) {
  const data = await nodeRequest<{ user: NodeUser }>(
    `/api/users/${encodeURIComponent(username)}`,
  );
  return mapNodeUser(data.user);
}
export async function getCurrentUser() {
  const data = await nodeRequest<{ user: NodeUser }>("/api/auth/profile");
  return getUserByUsername(data.user.username);
}
export async function updateUserProfile(data: UpdateUserRequest) {
  const result = await nodeMutation<{ user: NodeUser }>(
    "/api/users/me",
    {
      displayName: data.displayName,
      bio: data.bio,
      location: data.location,
      website: data.website,
    },
    "PATCH",
  );
  return mapNodeUser(result.user);
}
export async function uploadProfileImage(file: File, kind: "avatar" | "cover") {
  const body = new FormData();
  body.append("image", file);
  const data = await nodeRequest<{ user: NodeUser }>(`/api/users/me/${kind}`, {
    method: "PUT",
    body,
  });
  return mapNodeUser(data.user);
}
export async function findPlaces(query: string) {
  const data = await nodeRequest<{
    places: { id: string; description: string }[];
  }>(apiPath("/api/places/autocomplete", { q: query }));
  return data.places;
}
export async function followUser(id: string) {
  await nodeMutation(`/api/users/${encodeURIComponent(id)}/follow`);
}
export async function unfollowUser(id: string) {
  await nodeMutation(
    `/api/users/${encodeURIComponent(id)}/follow`,
    undefined,
    "DELETE",
  );
}
export const listUserFollowers = (id: string, page = 0, size = 20) =>
  cursorPage<NodeUser, UserProfile>(
    `/api/users/${encodeURIComponent(id)}/followers`,
    "users",
    mapNodeUser,
    page,
    size,
  );
export const listUserFollowing = (id: string, page = 0, size = 20) =>
  cursorPage<NodeUser, UserProfile>(
    `/api/users/${encodeURIComponent(id)}/following`,
    "users",
    mapNodeUser,
    page,
    size,
  );
export async function searchActiveUsers(query: string, page = 0, size = 20) {
  if (!query.trim()) return pageResult<UserProfile>([], page, size);
  const data = await nodeRequest<{ users: NodeUser[] }>(
    apiPath("/api/search", { q: query, type: "users" }),
  );
  return pageResult(
    data.users.slice(page * size, (page + 1) * size).map(mapNodeUser),
    page,
    size,
    data.users.length > (page + 1) * size,
  );
}
