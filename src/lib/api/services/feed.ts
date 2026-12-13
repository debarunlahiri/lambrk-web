import { API_BASE, fetchJson } from "../client";
import type { FeedResponse } from "../types/feed";

export async function getFeed(params?: {
  limit?: number;
  sortBy?: string;
  includeNsfw?: boolean;
  fromFollowingOnly?: boolean;
  timeDecayFactor?: number;
}): Promise<FeedResponse> {
  const qs = new URLSearchParams();
  if (params?.limit) qs.set("limit", String(params.limit));
  if (params?.sortBy) qs.set("sortBy", params.sortBy);
  if (params?.includeNsfw !== undefined) qs.set("includeNsfw", String(params.includeNsfw));
  if (params?.fromFollowingOnly !== undefined) qs.set("fromFollowingOnly", String(params.fromFollowingOnly));
  if (params?.timeDecayFactor) qs.set("timeDecayFactor", String(params.timeDecayFactor));
  return fetchJson<FeedResponse>(`${API_BASE}/api/feed?${qs.toString()}`);
}

export async function getFeedHot(limit = 20): Promise<FeedResponse> {
  return fetchJson<FeedResponse>(`${API_BASE}/api/feed/hot?limit=${limit}`);
}

export async function getFeedNew(limit = 20): Promise<FeedResponse> {
  return fetchJson<FeedResponse>(`${API_BASE}/api/feed/new?limit=${limit}`);
}

export async function getFeedTop(limit = 20, timePeriod = "all"): Promise<FeedResponse> {
  return fetchJson<FeedResponse>(`${API_BASE}/api/feed/top?limit=${limit}&timePeriod=${timePeriod}`);
}

export async function getFeedDiscover(limit = 20): Promise<FeedResponse> {
  return fetchJson<FeedResponse>(`${API_BASE}/api/feed/discover?limit=${limit}`);
}
