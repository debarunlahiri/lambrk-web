import { prepareVideo } from "@/lib/media";
import { ApiError } from "../client";
import {
  apiPath,
  cursorPage,
  nodeMutation,
  nodeRequest,
  nodeUpload,
} from "../node";
import { mapNodePost } from "../adapters";
import type { NodePost } from "../node-types";
import type { FeedPost } from "../types/post";

export interface MediaPostRequest {
  content: string;
  files: File[];
  altText: string;
  communityId?: string | null;
  loopMix?: boolean;
  signal?: AbortSignal;
  onProgress?: (fraction: number) => void;
}

export async function publishMediaPost(
  data: MediaPostRequest,
): Promise<FeedPost> {
  if (!data.files.length)
    throw new ApiError({ status: 400, detail: "Add a photo, GIF or video." });
  if (data.files.length > 10)
    throw new ApiError({ status: 400, detail: "Choose up to 10 files." });
  if (!data.altText.trim())
    throw new ApiError({
      status: 400,
      detail: "Describe your media for accessibility.",
    });
  if (data.content.length > 500)
    throw new ApiError({
      status: 400,
      detail: "Captions can have up to 500 characters.",
    });
  if (data.files.some((file) => file.size > 100 * 1024 * 1024)) {
    throw new ApiError({ status: 400, detail: "Choose files under 100 MB." });
  }
  if (data.files.some((file) => !/^(image|video)\//.test(file.type))) {
    throw new ApiError({
      status: 400,
      detail: "Choose an image, GIF or video.",
    });
  }
  const first = data.files[0];
  if (
    data.loopMix &&
    (data.files.length !== 1 || !first.type.startsWith("video/"))
  ) {
    throw new ApiError({
      status: 400,
      detail: "Choose one video for LoopMix.",
    });
  }
  const body = new FormData();
  body.append(first.type.startsWith("video/") ? "video" : "image", first);
  if (
    data.files.reduce((total, file) => total + file.size, 0) >
    200 * 1024 * 1024
  ) {
    throw new ApiError({
      status: 400,
      detail: "Keep the combined upload under 200 MB.",
    });
  }
  if (first.type.startsWith("video/")) {
    const info = await prepareVideo(first, data.signal);
    body.append("width", String(info.width));
    body.append("height", String(info.height));
    body.append("durationMs", String(info.durationMs));
    if (info.cover) body.append("image", info.cover, "cover.jpg");
  }
  for (const [index, file] of data.files.slice(1).entries()) {
    body.append("extras", file);
    if (file.type.startsWith("video/")) {
      const info = await prepareVideo(file, data.signal);
      if (info.cover) body.append("covers", info.cover, `${index}.jpg`);
    }
  }
  body.append("caption", data.content.trim());
  body.append("altText", data.altText.trim());
  if (data.communityId) body.append("communityId", data.communityId);
  if (data.loopMix) body.append("isLoopMix", "true");
  const result = await nodeUpload<{ post: NodePost }>(
    "/api/posts",
    body,
    data.signal,
    data.onProgress,
  );
  return mapNodePost(result.post);
}

export async function getPost(postId: string) {
  const data = await nodeRequest<{ post: NodePost }>(
    `/api/posts/${encodeURIComponent(postId)}`,
  );
  return mapNodePost(data.post);
}

export async function deletePost(postId: string) {
  await nodeMutation(
    `/api/posts/${encodeURIComponent(postId)}`,
    undefined,
    "DELETE",
  );
}

export function postPage(
  params: Record<string, string | undefined>,
  page = 0,
  size = 20,
) {
  return cursorPage<NodePost, FeedPost>(
    apiPath("/api/posts/feed", params),
    "posts",
    mapNodePost,
    page,
    size,
  );
}

export const listPostsBest = (page = 0, size = 20) =>
  postPage({ sort: "hot" }, page, size);
export const listPostsTrending = (page = 0, size = 20, timeframe = "day") =>
  cursorPage<NodePost, FeedPost>(
    apiPath("/api/posts/trending", { timeframe }),
    "posts",
    mapNodePost,
    page,
    size,
  );
export const listPostsHot = (page = 0, size = 20) =>
  listPostsTrending(page, size, "week");
export const listPostsNew = (page = 0, size = 20) =>
  postPage({ sort: "new" }, page, size);
export const listPostsTop = (page = 0, size = 20) =>
  postPage({ sort: "top" }, page, size);
export const listCommunityPosts = (id: string, page = 0, size = 20) =>
  postPage({ sort: "new", communityId: id }, page, size);
export const listUserPosts = (id: string, page = 0, size = 20) =>
  postPage({ sort: "new", authorId: id }, page, size);
export const listUserLoopMix = (id: string, page = 0, size = 20) =>
  postPage({ sort: "new", authorId: id, loopmix: "true" }, page, size);
export const listPostsMedia = (page = 0, size = 20) =>
  postPage({ sort: "hot", loopmix: "true" }, page, size);
export async function recordWatch(
  postId: string,
  watchedMs: number,
  durationMs?: number,
) {
  await nodeMutation(`/api/posts/${encodeURIComponent(postId)}/watch`, {
    watchedMs,
    durationMs,
  });
}
export async function markNotInterested(postId: string) {
  await nodeMutation(`/api/posts/${encodeURIComponent(postId)}/not-interested`);
}
export async function reportPost(postId: string, reason: string) {
  await nodeMutation("/api/reports", { postId, reason });
}
