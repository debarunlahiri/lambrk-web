import { apiPath, nodeRequest } from "../node";
import { mapNodePost, mapNodeUser, mapNodeComment } from "../adapters";
import type { NodePost, NodeUser, NodeComment } from "../node-types";
import type { SearchResponse } from "../types/search";
import { searchCommunities } from "./communities";

export async function advancedSearch(params: {
  query: string;
  type?: string;
  page?: number;
  size?: number;
  [key: string]: unknown;
}): Promise<SearchResponse> {
  const query = params.query.trim();
  const requested = (params.type || "all").toLowerCase();
  const type = ["users", "posts", "comments", "loopmix"].includes(requested)
    ? requested
    : "all";
  const wantsCommunities = ["all", "communities"].includes(requested);
  const [found, communities] = await Promise.all([
    requested === "communities"
      ? Promise.resolve({ posts: [], users: [], comments: [] })
      : nodeRequest<{
          posts: NodePost[];
          users: NodeUser[];
          comments: NodeComment[];
        }>(apiPath("/api/search", { q: query, type })),
    wantsCommunities
      ? searchCommunities(query, params.page || 0, params.size || 20)
      : Promise.resolve({ content: [] }),
  ]);
  const posts = found.posts.map(mapNodePost);
  const users = found.users.map(mapNodeUser);
  const comments = found.comments.map(mapNodeComment);
  const total =
    posts.length + users.length + comments.length + communities.content.length;
  return {
    posts,
    users,
    comments,
    communities: communities.content,
    metadata: {
      query,
      type: requested,
      sort: "NEW",
      timeFilter: "ALL",
      totalResults: total,
      pageNumber: 0,
      pageSize: 30,
      totalPages: total ? 1 : 0,
      searchTimeMs: 0,
      suggestions: [],
    },
  };
}
