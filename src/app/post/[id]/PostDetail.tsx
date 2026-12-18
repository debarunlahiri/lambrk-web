"use client";

import {
  use,
  useCallback,
  useEffect,
  useRef,
  useState,
  type FormEvent,
} from "react";
import Link from "next/link";
import { ImagePlus, Loader2, Send, X } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import {
  createComment,
  getPost,
  listCommentsForPost,
  uploadCommentImage,
  type ApiComment,
} from "@/lib/api";
import { mapFeedPost, type Post } from "@/lib/data";
import PostCard from "@/components/PostCard";
import CommentCard from "@/components/CommentCard";
import BackButton from "@/components/BackButton";
import LoadMore from "@/components/LoadMore";

export default function PostDetail({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  return <Detail key={id} postId={id} />;
}
function Detail({ postId }: { postId: string }) {
  const { user } = useAuth();
  const [post, setPost] = useState<Post | null>(null);
  const [postError, setPostError] = useState("");
  const [comments, setComments] = useState<ApiComment[]>([]);
  const [loading, setLoading] = useState(true);
  const [hasMore, setHasMore] = useState(true);
  const [error, setError] = useState("");
  const [content, setContent] = useState("");
  const [image, setImage] = useState<File | null>(null);
  const [altText, setAltText] = useState("");
  const [sending, setSending] = useState(false);
  const page = useRef(0);
  const busy = useRef(false);
  const mounted = useRef(true);
  const mergeComments = (old: ApiComment[], incoming: ApiComment[]) => {
    const map = new Map<string, ApiComment>();
    const visit = (rows: ApiComment[]) =>
      rows.forEach((row) => {
        map.set(row.id, { ...row, replies: [] });
        visit(row.replies);
      });
    visit(old);
    visit(incoming);
    const roots: ApiComment[] = [];
    for (const row of map.values()) {
      const parent = row.parentId ? map.get(row.parentId) : null;
      if (parent && parent.id !== row.id) parent.replies.push(row);
      else roots.push(row);
    }
    return roots;
  };
  useEffect(() => {
    let cancelled = false;
    getPost(postId)
      .then((row) => {
        if (!cancelled) setPost(mapFeedPost(row));
      })
      .catch((failure: unknown) => {
        if (!cancelled)
          setPostError(
            failure instanceof Error
              ? failure.message
              : "Could not load this post.",
          );
      });
    return () => {
      cancelled = true;
    };
  }, [postId]);
  const load = useCallback(async () => {
    if (busy.current) return;
    busy.current = true;
    setLoading(true);
    setError("");
    try {
      const result = await listCommentsForPost(postId, page.current, 25);
      if (!mounted.current) return;
      setComments((rows) => mergeComments(rows, result.content));
      setHasMore(!result.last);
      page.current += 1;
    } catch (failure) {
      if (mounted.current)
        setError(
          failure instanceof Error
            ? failure.message
            : "Could not load comments.",
        );
    } finally {
      busy.current = false;
      if (mounted.current) setLoading(false);
    }
  }, [postId]);
  useEffect(() => {
    mounted.current = true;
    void load();
    return () => {
      mounted.current = false;
    };
  }, [load]);
  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!user || !content.trim() || sending) return;
    setSending(true);
    setError("");
    try {
      const imageUrl = image ? await uploadCommentImage(image) : undefined;
      const row = await createComment({
        postId,
        content: content.trim(),
        parentCommentId: null,
        imageUrl,
        altText: image ? altText : undefined,
      });
      setComments((rows) => [row, ...rows]);
      setContent("");
      setImage(null);
      setAltText("");
      setPost((current) =>
        current ? { ...current, comments: current.comments + 1 } : current,
      );
    } catch (failure) {
      setError(
        failure instanceof Error
          ? failure.message
          : "Could not send this comment.",
      );
    } finally {
      setSending(false);
    }
  };
  return (
    <div className="space-y-5 py-5">
      <header className="flex items-center gap-3">
        <BackButton />
        <h1 className="text-xl font-bold">Post</h1>
      </header>
      {postError ? (
        <p role="alert" className="text-sm text-red-500">
          {postError}
        </p>
      ) : post ? (
        <PostCard post={post} />
      ) : (
        <Loader2 className="mx-auto my-12 animate-spin" />
      )}
      {post && (
        <>
          <h2 className="font-bold">Comments</h2>
          {user ? (
            <form
              onSubmit={submit}
              className="space-y-3 rounded-3xl border border-border bg-card p-4"
            >
              <textarea
                required
                maxLength={1000}
                rows={3}
                value={content}
                onChange={(event) => setContent(event.target.value)}
                placeholder="Add a comment…"
                aria-label="Comment"
                className="field"
              />
              {image && (
                <div className="space-y-3">
                  <div className="flex items-center gap-3 text-xs text-muted">
                    <span className="min-w-0 flex-1 truncate">
                      {image.name}
                    </span>
                    <button
                      type="button"
                      onClick={() => setImage(null)}
                      aria-label="Remove image"
                    >
                      <X size={16} />
                    </button>
                  </div>
                  <input
                    required
                    value={altText}
                    onChange={(event) => setAltText(event.target.value)}
                    placeholder="Describe the image"
                    aria-label="Image description"
                    className="field text-sm"
                  />
                </div>
              )}
              <div className="flex items-center justify-between">
                <label className="secondary-button cursor-pointer">
                  <ImagePlus size={18} />
                  <span className="text-xs">Add image</span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/gif"
                    className="sr-only"
                    disabled={sending}
                    onChange={(event) => {
                      setImage(event.target.files?.[0] || null);
                      event.target.value = "";
                    }}
                  />
                </label>
                <button
                  disabled={
                    sending || !content.trim() || (!!image && !altText.trim())
                  }
                  className="primary-button"
                >
                  {sending ? (
                    <Loader2 size={16} className="animate-spin" />
                  ) : (
                    <Send size={16} />
                  )}
                  Reply
                </button>
              </div>
            </form>
          ) : (
            <Link href="/login" className="secondary-button">
              Sign in to comment
            </Link>
          )}
          {comments.map((comment) => (
            <CommentCard key={comment.id} comment={comment} />
          ))}
          {!loading && !error && !comments.length && (
            <p className="py-8 text-center text-sm text-muted">
              Start the conversation.
            </p>
          )}
          <LoadMore
            loading={loading}
            hasMore={hasMore}
            error={error}
            onLoad={load}
          />
        </>
      )}
    </div>
  );
}
