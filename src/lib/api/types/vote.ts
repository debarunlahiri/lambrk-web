export interface VoteRequest {
  voteType: "LIKE" | "DISLIKE";
  postId?: string | null;
  commentId?: string | null;
}
