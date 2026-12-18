import { apiPath, cursorPage, nodeMutation, nodeRequest } from "../node";
import { mapNodeCommunity } from "../adapters";
import type { NodeCommunity } from "../node-types";
import type { Community } from "../types/community";
export const listCommunities = (page = 0, size = 20) =>
  cursorPage<NodeCommunity, Community>(
    "/api/communities",
    "communities",
    mapNodeCommunity,
    page,
    size,
  );
export const listTrendingCommunities = (page = 0, size = 20) =>
  cursorPage<NodeCommunity, Community>(
    apiPath("/api/communities", { sort: "popular" }),
    "communities",
    mapNodeCommunity,
    page,
    size,
  );
export const searchCommunities = (query: string, page = 0, size = 20) =>
  cursorPage<NodeCommunity, Community>(
    apiPath("/api/communities", { search: query }),
    "communities",
    mapNodeCommunity,
    page,
    size,
  );
export async function getCommunityByName(name: string) {
  const result = await nodeRequest<{ community: NodeCommunity }>(
    `/api/communities/${encodeURIComponent(name)}`,
  );
  return mapNodeCommunity(result.community);
}
export async function getCommunityById(id: string) {
  const list = await listCommunities(0, 100);
  const found = list.content.find((community) => community.id === id);
  if (!found) throw new Error("Community not found");
  return getCommunityByName(found.name);
}
export async function createCommunity(data: {
  name: string;
  title: string;
  description: string;
  isPublic: boolean;
  [key: string]: unknown;
}) {
  const result = await nodeMutation<{ community: NodeCommunity }>(
    "/api/communities",
    {
      name: data.name,
      displayName: data.title,
      description: data.description,
      isPublic: data.isPublic,
    },
  );
  return mapNodeCommunity(result.community);
}
export async function subscribeToCommunity(id: string) {
  await nodeMutation(`/api/communities/${encodeURIComponent(id)}/subscribe`);
}
export async function unsubscribeFromCommunity(id: string) {
  await nodeMutation(`/api/communities/${encodeURIComponent(id)}/unsubscribe`);
}
export async function getUserSubscriptions() {
  const result: Community[] = [];
  for (let page = 0; ; page += 1) {
    const data = await listCommunities(page, 100);
    result.push(
      ...data.content.filter((community) => community.isUserSubscribed),
    );
    if (data.last) return result;
  }
}
