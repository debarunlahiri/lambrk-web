"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Bookmark } from "lucide-react";
import { listBookmarks } from "@/lib/api";
import { mapFeedPost, type Post } from "@/lib/data";
import PostCard from "@/components/PostCard";
import LoadMore from "@/components/LoadMore";

export default function BookmarksPage() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [hasMore, setHasMore] = useState(true);
  const [error, setError] = useState("");
  const page = useRef(0);
  const busy = useRef(false);
  const mounted = useRef(true);
  const load = useCallback(async () => {
    if (busy.current) return;
    busy.current = true;
    setLoading(true);
    setError("");
    try {
      const result = await listBookmarks(page.current, 20);
      if (!mounted.current) return;
      setPosts((rows) => {
        const ids = new Set(rows.map((row) => row.id));
        return [
          ...rows,
          ...result.content
            .map((post) => ({ ...mapFeedPost(post), isBookmarked: true }))
            .filter((row) => !ids.has(row.id)),
        ];
      });
      setHasMore(!result.last);
      page.current += 1;
    } catch (failure) {
      if (mounted.current)
        setError(
          failure instanceof Error
            ? failure.message
            : "Could not load saved posts.",
        );
    } finally {
      busy.current = false;
      if (mounted.current) setLoading(false);
    }
  }, []);
  useEffect(() => {
    mounted.current = true;
    void load();
    return () => {
      mounted.current = false;
    };
  }, [load]);
  return (
    <div className="space-y-5 py-6">
      <h1 className="flex items-center gap-3 text-2xl font-black">
        <Bookmark className="text-accent" />
        Bookmarks
      </h1>
      {posts.map((post) => (
        <PostCard key={post.id} post={post} />
      ))}
      {!loading && !error && !posts.length && (
        <p className="rounded-3xl border border-border py-12 text-center text-muted">
          Posts you save will appear here.
        </p>
      )}
      <LoadMore
        loading={loading}
        hasMore={hasMore}
        error={error}
        onLoad={load}
      />
    </div>
  );
}
