"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ThumbsUp,
  ThumbsDown,
  MessageCircle,
  Send,
  Loader2,
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/contexts/ToastContext";
import { createComment, voteComment, type ApiComment } from "@/lib/api";
import MentionTextarea from "./MentionTextarea";
import LoginRequiredDialog from "./LoginRequiredDialog";

export default function CommentCard({
  comment,
  onReply,
  depth = 0,
}: {
  comment: ApiComment;
  onReply?: (reply: ApiComment) => void;
  depth?: number;
}) {
  const { isAuthenticated } = useAuth();
  const { show } = useToast();
  const [vote, setVote] = useState(comment.userVote);
  const [likes, setLikes] = useState(comment.likeCount);
  const [dislikes, setDislikes] = useState(comment.dislikeCount);
  const [voting, setVoting] = useState(false);
  const [replyOpen, setReplyOpen] = useState(false);
  const [replyText, setReplyText] = useState("");
  const [sending, setSending] = useState(false);
  const [expanded, setExpanded] = useState(true);
  const [createdReplies, setCreatedReplies] = useState<ApiComment[]>([]);
  const [loginOpen, setLoginOpen] = useState(false);
  const replies = [
    ...new Map(
      [...createdReplies, ...(comment.replies || [])].map((row) => [
        row.id,
        row,
      ]),
    ).values(),
  ];
  const requireAuth = () => {
    if (isAuthenticated) return true;
    setLoginOpen(true);
    return false;
  };
  const castVote = async (type: "LIKE" | "DISLIKE") => {
    if (!requireAuth() || voting) return;
    const previous = { vote, likes, dislikes };
    const next = vote === type ? null : type;
    setVote(next);
    setLikes(
      Math.max(0, likes + Number(next === "LIKE") - Number(vote === "LIKE")),
    );
    setDislikes(
      Math.max(
        0,
        dislikes + Number(next === "DISLIKE") - Number(vote === "DISLIKE"),
      ),
    );
    setVoting(true);
    try {
      await voteComment(comment.id, type);
    } catch (failure) {
      setVote(previous.vote);
      setLikes(previous.likes);
      setDislikes(previous.dislikes);
      show(
        failure instanceof Error ? failure.message : "Could not vote.",
        "error",
      );
    } finally {
      setVoting(false);
    }
  };
  const sendReply = async () => {
    if (!requireAuth() || sending || !replyText.trim()) return;
    if (replyText.length > 1000) {
      show("Replies can have up to 1,000 characters.", "error");
      return;
    }
    setSending(true);
    try {
      const row = await createComment({
        content: replyText.trim(),
        postId: comment.postId,
        parentCommentId: comment.id,
      });
      setCreatedReplies((rows) => [row, ...rows]);
      setReplyText("");
      setReplyOpen(false);
      setExpanded(true);
      onReply?.(row);
    } catch (failure) {
      show(
        failure instanceof Error
          ? failure.message
          : "Could not send your reply.",
        "error",
      );
    } finally {
      setSending(false);
    }
  };
  return (
    <article className="flex gap-3 py-3">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-surface text-xs font-bold">
        {comment.author.avatarUrl ? (
          <img
            src={comment.author.avatarUrl}
            alt=""
            loading="lazy"
            className="h-full w-full object-cover"
          />
        ) : (
          comment.author.displayName.slice(0, 2).toUpperCase()
        )}
      </div>
      <div className="min-w-0 flex-1 space-y-2">
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href={`/user/${encodeURIComponent(comment.author.username)}`}
            className="text-sm font-bold"
          >
            {comment.author.displayName}
          </Link>
          <span className="text-xs text-muted">@{comment.author.username}</span>
          <time dateTime={comment.createdAt} className="text-xs text-muted">
            {new Date(comment.createdAt).toLocaleDateString()}
          </time>
        </div>
        <p
          className={`whitespace-pre-wrap break-words text-sm ${comment.isDeleted ? "italic text-muted" : ""}`}
        >
          {comment.isDeleted ? "This comment was deleted." : comment.content}
        </p>
        {!comment.isDeleted && comment.imageUrl && (
          <a href={comment.imageUrl} target="_blank" rel="noopener noreferrer">
            <img
              src={comment.imageUrl}
              alt={comment.content || "Comment attachment"}
              loading="lazy"
              className="max-h-72 rounded-2xl object-contain"
            />
          </a>
        )}
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => castVote("LIKE")}
            disabled={voting}
            aria-label="Like comment"
            className={`flex items-center gap-1 rounded-full px-2 py-1 text-xs ${vote === "LIKE" ? "text-accent" : "text-muted"}`}
          >
            <ThumbsUp size={14} />
            {likes || ""}
          </button>
          <button
            onClick={() => castVote("DISLIKE")}
            disabled={voting}
            aria-label="Dislike comment"
            className={`flex items-center gap-1 rounded-full px-2 py-1 text-xs ${vote === "DISLIKE" ? "text-red-500" : "text-muted"}`}
          >
            <ThumbsDown size={14} />
            {dislikes || ""}
          </button>
          <button
            onClick={() => {
              if (requireAuth()) setReplyOpen((value) => !value);
            }}
            className="flex items-center gap-1 rounded-full px-2 py-1 text-xs text-muted"
          >
            <MessageCircle size={14} />
            Reply
          </button>
          {replies.length > 0 && (
            <button
              onClick={() => setExpanded((value) => !value)}
              className="text-xs text-accent"
            >
              {expanded ? "Hide" : "Show"} {replies.length} replies
            </button>
          )}
        </div>
        {replyOpen && (
          <div className="space-y-2 rounded-2xl border border-border p-3">
            <MentionTextarea
              value={replyText}
              onChange={setReplyText}
              placeholder="Write a reply…"
              rows={2}
              autoFocus
              className="p-2 text-sm"
            />
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setReplyOpen(false)}
                className="secondary-button"
              >
                Cancel
              </button>
              <button
                onClick={sendReply}
                disabled={sending || !replyText.trim()}
                className="primary-button"
              >
                {sending ? (
                  <Loader2 size={14} className="animate-spin" />
                ) : (
                  <Send size={14} />
                )}
                Reply
              </button>
            </div>
          </div>
        )}
        {expanded && replies.length > 0 && (
          <div className={depth < 2 ? "border-l border-border pl-3" : ""}>
            {replies.map((row) => (
              <CommentCard
                key={row.id}
                comment={row}
                depth={depth + 1}
                onReply={onReply}
              />
            ))}
          </div>
        )}
      </div>
      <LoginRequiredDialog
        open={loginOpen}
        onClose={() => setLoginOpen(false)}
        action="join the conversation"
      />
    </article>
  );
}
