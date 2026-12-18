"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Images } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { listUserPosts, listUserLoopMix, type FeedPost } from "@/lib/api";
import BackButton from "@/components/BackButton";
import LoadMore from "@/components/LoadMore";

export default function FilesPage() {
  const { user } = useAuth();
  const [tab, setTab] = useState("posts");
  return (
    <div className="space-y-5 py-6">
      <header className="flex items-center gap-3">
        <BackButton />
        <Images className="text-accent" />
        <h1 className="text-2xl font-black">Your media</h1>
      </header>
      <p className="text-sm text-muted">
        Photos, GIFs and videos you have shared. Open a post to manage it.
      </p>
      <div className="flex gap-2">
        {["posts", "loopmix"].map((key) => (
          <button
            key={key}
            onClick={() => setTab(key)}
            className={`rounded-full px-4 py-2 text-sm ${key === tab ? "bg-accent text-white" : "bg-card"}`}
          >
            {key === "posts" ? "Posts" : "LoopMix"}
          </button>
        ))}
      </div>
      {user && (
        <MediaList key={tab} userId={user.id} loopMix={tab === "loopmix"} />
      )}
      <Link href="/compose" className="primary-button">
        Share media
      </Link>
    </div>
  );
}
function MediaList({ userId, loopMix }: { userId: string; loopMix: boolean }) {
  const [posts, setPosts] = useState<FeedPost[]>([]);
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
      const result = await (loopMix ? listUserLoopMix : listUserPosts)(
        userId,
        page.current,
        20,
      );
      if (!mounted.current) return;
      setPosts((rows) => {
        const ids = new Set(rows.map((row) => row.id));
        return [...rows, ...result.content.filter((row) => !ids.has(row.id))];
      });
      setHasMore(!result.last);
      page.current += 1;
    } catch (failure) {
      if (mounted.current)
        setError(
          failure instanceof Error
            ? failure.message
            : "Could not load your media.",
        );
    } finally {
      busy.current = false;
      if (mounted.current) setLoading(false);
    }
  }, [userId, loopMix]);
  useEffect(() => {
    mounted.current = true;
    void load();
    return () => {
      mounted.current = false;
    };
  }, [load]);
  return (
    <>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {posts.flatMap((post) =>
          (post.media || []).map((file) => (
            <Link
              key={file.id}
              href={`/post/${post.id}`}
              className="overflow-hidden rounded-2xl border border-border bg-card"
            >
              {file.type === "VIDEO" ? (
                <video
                  src={file.url}
                  poster={file.thumbnailUrl || undefined}
                  muted
                  preload="metadata"
                  className="aspect-square w-full object-cover"
                />
              ) : (
                <img
                  src={file.thumbnailUrl || file.url}
                  alt={file.altText || post.content || "Your media"}
                  loading="lazy"
                  className="aspect-square w-full object-cover"
                />
              )}
              <p className="truncate px-3 py-2 text-xs text-muted">
                {post.content || file.type.toLowerCase()}
              </p>
            </Link>
          )),
        )}
      </div>
      {!loading && !error && !posts.length && (
        <p className="py-12 text-center text-muted">No shared media yet.</p>
      )}
      <LoadMore
        hasMore={hasMore}
        loading={loading}
        error={error}
        onLoad={load}
      />
    </>
  );
}
