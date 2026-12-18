import { cursorPage, nodeMutation } from "../node";
import { mapNodePost } from "../adapters";
import type { NodePost } from "../node-types";
import type { FeedPost } from "../types/post";
export async function bookmarkPost(postId: string) {
  await nodeMutation("/api/saved", { postId });
}
export const unbookmarkPost = bookmarkPost;
export const listBookmarks = (page = 0, size = 20) =>
  cursorPage<NodePost, FeedPost>(
    "/api/saved",
    "posts",
    mapNodePost,
    page,
    size,
  );
