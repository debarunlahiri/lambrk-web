import { API_BASE, fetchJson } from "../client";
import type { SearchResponse } from "../types/search";

export async function advancedSearch(params: {
  query: string;
  type?: string;
  sort?: string;
  timeFilter?: string;
  communities?: string[];
  flairs?: string[];
  includeNSFW?: boolean;
  includeOver18?: boolean;
  minScore?: number | null;
  minComments?: number | null;
  minVotes?: number | null;
  page?: number;
  size?: number;
}): Promise<SearchResponse> {
  return fetchJson<SearchResponse>(`${API_BASE}/api/search`, {
    method: "POST",
    body: JSON.stringify({
      query: params.query,
      type: params.type || "ALL",
      sort: params.sort || "RELEVANCE",
      timeFilter: params.timeFilter || "ALL",
      communities: params.communities || [],
      flairs: params.flairs || [],
      includeNSFW: params.includeNSFW ?? false,
      includeOver18: params.includeOver18 ?? false,
      minScore: params.minScore ?? null,
      minComments: params.minComments ?? null,
      minVotes: params.minVotes ?? null,
      page: params.page ?? 0,
      size: params.size ?? 20,
    }),
  });
}

export async function globalSearchPosts(query: string, page = 0, size = 20, sort = "RELEVANCE"): Promise<SearchResponse> {
  return fetchJson<SearchResponse>(
    `${API_BASE}/api/search/posts?query=${encodeURIComponent(query)}&page=${page}&size=${size}&sort=${sort}`
  );
}

export async function searchComments(query: string, page = 0, size = 20, sort = "RELEVANCE"): Promise<SearchResponse> {
  return fetchJson<SearchResponse>(
    `${API_BASE}/api/search/comments?query=${encodeURIComponent(query)}&page=${page}&size=${size}&sort=${sort}`
  );
}

export async function searchUsers(query: string, page = 0, size = 20, sort = "RELEVANCE"): Promise<SearchResponse> {
  return fetchJson<SearchResponse>(
    `${API_BASE}/api/search/users?query=${encodeURIComponent(query)}&page=${page}&size=${size}&sort=${sort}`
  );
}

export async function searchAll(query: string, page = 0, size = 20, sort = "RELEVANCE"): Promise<SearchResponse> {
  return fetchJson<SearchResponse>(
    `${API_BASE}/api/search/all?query=${encodeURIComponent(query)}&page=${page}&size=${size}&sort=${sort}`
  );
}

export async function searchCommunitiesApi(query: string, page = 0, size = 20, sort = "RELEVANCE"): Promise<SearchResponse> {
  return fetchJson<SearchResponse>(
    `${API_BASE}/api/search/communities?query=${encodeURIComponent(query)}&page=${page}&size=${size}&sort=${sort}`
  );
}

export async function getSearchSuggestions(query: string, type = "posts"): Promise<string[]> {
  return fetchJson<string[]>(
    `${API_BASE}/api/search/suggestions?query=${encodeURIComponent(query)}&type=${type}`
  );
}

export async function getTrendingSearches(page = 0, size = 20): Promise<SearchResponse> {
  return fetchJson<SearchResponse>(
    `${API_BASE}/api/search/trending?page=${page}&size=${size}`
  );
}
