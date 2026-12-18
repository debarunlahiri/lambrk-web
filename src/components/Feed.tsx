"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Clock, Flame, Inbox, Sparkles, TrendingUp } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import {
  listPostsBest,
  listPostsTrending,
  listPostsHot,
  listPostsNew,
  listPostsTop,
} from "@/lib/api";
import { mapFeedPost, type Post } from "@/lib/data";
import PostCard from "./PostCard";
import StoryTray from "./StoryTray";
import CreateOptions from "./CreateOptions";
import LoadMore from "./LoadMore";
import { PostSkeletonList } from "./Skeleton";

const tabs = [
  { key: "best", label: "Best", icon: Sparkles },
  { key: "hot", label: "Hot", icon: Flame },
  { key: "new", label: "New", icon: Clock },
  { key: "top", label: "Top", icon: TrendingUp },
];
export default function Feed() {
  const { isAuthenticated } = useAuth();
  const [tab, setTab] = useState("best");
  return (
    <div className="flex flex-col gap-5">
      <StoryTray />
      {isAuthenticated && <CreateOptions />}
      <div
        className="flex gap-1 rounded-full border border-border bg-card p-1"
        role="tablist"
        aria-label="Feed order"
      >
        {tabs.map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            role="tab"
            aria-selected={tab === key}
            onClick={() => setTab(key)}
            className={`flex flex-1 items-center justify-center gap-2 rounded-full px-3 py-2 text-sm font-semibold ${tab === key ? "bg-accent text-white" : "text-muted hover:bg-surface"}`}
          >
            <Icon size={16} />
            <span>{label}</span>
          </button>
        ))}
      </div>
      <FeedStream key={tab} sort={tab} />
    </div>
  );
}

export function FeedStream({ sort = "hot" }: { sort?: string }) {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [hasMore, setHasMore] = useState(true);
  const page = useRef(0);
  const busy = useRef(false);
  const mounted = useRef(true);
  const load = useCallback(async () => {
    if (busy.current) return;
    busy.current = true;
    setLoading(true);
    setError("");
    try {
      const fetchPage =
        sort === "best"
          ? listPostsBest
          : sort === "trending"
            ? listPostsTrending
            : sort === "new"
              ? listPostsNew
              : sort === "top"
                ? listPostsTop
                : listPostsHot;
      const result = await fetchPage(page.current, 20);
      if (!mounted.current) return;
      setPosts((current) => {
        const seen = new Set(current.map((post) => post.id));
        return [
          ...current,
          ...result.content
            .map(mapFeedPost)
            .filter((post) => !seen.has(post.id)),
        ];
      });
      setHasMore(!result.last);
      page.current += 1;
    } catch (failure) {
      if (mounted.current)
        setError(
          failure instanceof Error ? failure.message : "Could not load posts.",
        );
    } finally {
      busy.current = false;
      if (mounted.current) setLoading(false);
    }
  }, [sort]);
  useEffect(() => {
    mounted.current = true;
    void load();
    return () => {
      mounted.current = false;
    };
  }, [load]);
  return (
    <div className="flex flex-col gap-4">
      {posts.map((post) => (
        <PostCard key={post.id} post={post} />
      ))}
      {loading && !posts.length && <PostSkeletonList count={3} />}
      {!loading && !posts.length && !error && (
        <div className="flex flex-col items-center gap-3 rounded-3xl border border-border py-12 text-muted">
          <Inbox size={32} />
          <p>No posts yet.</p>
        </div>
      )}
      <LoadMore
        hasMore={hasMore}
        loading={loading}
        error={error}
        onLoad={load}
      />
    </div>
  );
}
