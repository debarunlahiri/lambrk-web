import { nodeMutation } from "../node";
export async function votePost(postId: string, voteType: "LIKE" | "DISLIKE") {
  await nodeMutation("/api/votes", {
    postId,
    voteType: voteType === "LIKE" ? "upvote" : "downvote",
  });
}
export async function voteComment(
  commentId: string,
  voteType: "LIKE" | "DISLIKE",
) {
  await nodeMutation(`/api/comments/${encodeURIComponent(commentId)}/vote`, {
    voteType: voteType === "LIKE" ? "upvote" : "downvote",
  });
}
