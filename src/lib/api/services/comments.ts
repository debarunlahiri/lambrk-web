import { cursorPage, nodeMutation } from "../node";
import { mapNodeComment } from "../adapters";
import type { NodeComment } from "../node-types";
import type { ApiComment } from "../types/comment";
export async function listCommentsForPost(postId: string, page = 0, size = 25) {
  const result = await cursorPage<NodeComment, ApiComment>(
    `/api/comments/${encodeURIComponent(postId)}`,
    "comments",
    mapNodeComment,
    page,
    size,
  );
  const byId = new Map(result.content.map((comment) => [comment.id, comment]));
  const roots: ApiComment[] = [];
  for (const comment of result.content) {
    const parent = comment.parentId ? byId.get(comment.parentId) : null;
    if (parent && parent !== comment) parent.replies.push(comment);
    else roots.push(comment);
  }
  return { ...result, content: roots };
}
export async function createComment(data: {
  content: string;
  postId: string;
  parentCommentId: string | null;
  imageUrl?: string;
  altText?: string;
}) {
  const result = await nodeMutation<{ comment: NodeComment }>("/api/comments", {
    ...data,
    parentId: data.parentCommentId,
  });
  return mapNodeComment(result.comment);
}
