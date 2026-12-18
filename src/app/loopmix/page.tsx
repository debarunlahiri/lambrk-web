"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Loader2 } from "lucide-react";
import { listPostsMedia } from "@/lib/api";
import { mapFeedPost, type Post } from "@/lib/data";
import LoopMixViewer from "@/components/LoopMixViewer";

export default function LoopMixPage() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState("");
  const [hasMore, setHasMore] = useState(true);
  const page = useRef(0);
  const busy = useRef(false);
  const mounted = useRef(true);
  const fetchPage = useCallback(async () => {
    if (busy.current) return;
    busy.current = true;
    setLoadingMore(true);
    setError("");
    try {
      const data = await listPostsMedia(page.current, 20);
      if (!mounted.current) return;
      setPosts((current) => {
        const ids = new Set(current.map((post) => post.id));
        return [
          ...current,
          ...data.content.map(mapFeedPost).filter((post) => !ids.has(post.id)),
        ];
      });
      setHasMore(!data.last);
      page.current += 1;
    } catch (failure) {
      if (mounted.current)
        setError(
          failure instanceof Error
            ? failure.message
            : "Could not load LoopMix.",
        );
    } finally {
      busy.current = false;
      if (mounted.current) {
        setLoading(false);
        setLoadingMore(false);
      }
    }
  }, []);
  useEffect(() => {
    mounted.current = true;
    queueMicrotask(() => {
      if (mounted.current) void fetchPage();
    });
    return () => {
      mounted.current = false;
    };
  }, [fetchPage]);
  if (loading)
    return (
      <div className="flex h-[80dvh] items-center justify-center">
        <Loader2 size={32} className="animate-spin text-accent" />
      </div>
    );
  if (!posts.length)
    return (
      <div className="space-y-4 py-20 text-center">
        <p className="text-muted">{error || "No LoopMix videos yet."}</p>
        {error && (
          <button onClick={fetchPage} className="secondary-button">
            Try again
          </button>
        )}
      </div>
    );
  return (
    <div className="relative -mx-4 min-h-[100dvh] bg-black md:mx-0">
      <LoopMixViewer
        posts={posts}
        hasMore={hasMore && !error}
        loadingMore={loadingMore}
        onLoadMore={fetchPage}
      />
      {error && (
        <div className="absolute inset-x-4 top-4 z-30 rounded-2xl bg-black/80 p-4 text-sm text-white">
          <p>{error}</p>
          <button onClick={fetchPage} className="mt-2 underline">
            Retry loading more
          </button>
        </div>
      )}
    </div>
  );
}
