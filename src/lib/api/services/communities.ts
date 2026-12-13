import { API_BASE, fetchJson } from "../client";
import type { Community, PaginatedCommunities } from "../types/community";

export async function listCommunities(page = 0, size = 20): Promise<PaginatedCommunities> {
  return fetchJson<PaginatedCommunities>(
    `${API_BASE}/api/communities?page=${page}&size=${size}`
  );
}

export async function listTrendingCommunities(page = 0, size = 20): Promise<PaginatedCommunities> {
  return fetchJson<PaginatedCommunities>(
    `${API_BASE}/api/communities/trending?page=${page}&size=${size}`
  );
}

export async function searchCommunities(query: string, page = 0, size = 20): Promise<PaginatedCommunities> {
  return fetchJson<PaginatedCommunities>(
    `${API_BASE}/api/communities/search?query=${encodeURIComponent(query)}&page=${page}&size=${size}`
  );
}

export async function getCommunityById(id: string): Promise<Community> {
  return fetchJson<Community>(`${API_BASE}/api/communities/${id}`);
}

export async function getCommunityByName(name: string): Promise<Community> {
  return fetchJson<Community>(`${API_BASE}/api/communities/r/${name}`);
}

export async function createCommunity(data: {
  name: string;
  title: string;
  description: string;
  sidebarText: string;
  isPublic: boolean;
  isRestricted: boolean;
  isOver18: boolean;
  categoryIds: string[];
  iconImageUrl?: string;
  headerImageUrl?: string;
}): Promise<Community> {
  return fetchJson<Community>(`${API_BASE}/api/communities`, {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export async function subscribeToCommunity(communityId: string): Promise<void> {
  await fetchJson<void>(`${API_BASE}/api/communities/${communityId}/subscribe`, {
    method: "POST",
  });
}

export async function unsubscribeFromCommunity(communityId: string): Promise<void> {
  await fetchJson<void>(`${API_BASE}/api/communities/${communityId}/unsubscribe`, {
    method: "POST",
  });
}

export async function getUserSubscriptions(): Promise<Community[]> {
  return fetchJson<Community[]>(`${API_BASE}/api/communities/user/subscriptions`);
}
