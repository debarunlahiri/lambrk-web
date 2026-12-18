"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Hash, Loader2, UserCheck, UserPlus } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import {
  getCommunityByName,
  listCommunityPosts,
  subscribeToCommunity,
  unsubscribeFromCommunity,
  type Community,
} from "@/lib/api";
import { mapFeedPost, type Post } from "@/lib/data";
import BackButton from "@/components/BackButton";
import PostCard from "@/components/PostCard";
import LoadMore from "@/components/LoadMore";

export default function CommunityPage() {
  const { name } = useParams<{ name: string }>();
  return <CommunityView key={name} name={name} />;
}
function CommunityView({ name }: { name: string }) {
  const { isAuthenticated } = useAuth();
  const [community, setCommunity] = useState<Community | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    let cancelled = false;
    getCommunityByName(name)
      .then((row) => {
        if (!cancelled) setCommunity(row);
      })
      .catch((failure: unknown) => {
        if (!cancelled)
          setError(
            failure instanceof Error
              ? failure.message
              : "Could not load this community.",
          );
      });
    return () => {
      cancelled = true;
    };
  }, [name, isAuthenticated]);
  const join = async () => {
    if (!community || busy) return;
    setBusy(true);
    setError("");
    try {
      await (community.isUserSubscribed
        ? unsubscribeFromCommunity(community.id)
        : subscribeToCommunity(community.id));
      setCommunity(await getCommunityByName(name));
    } catch (failure) {
      setError(
        failure instanceof Error
          ? failure.message
          : "Could not change your membership.",
      );
    } finally {
      setBusy(false);
    }
  };
  if (!community)
    return error ? (
      <p role="alert" className="py-12 text-red-500">
        {error}
      </p>
    ) : (
      <Loader2 className="mx-auto my-12 animate-spin" />
    );
  return (
    <div className="space-y-5 py-5">
      <header className="flex items-center gap-3">
        <BackButton />
        <h1 className="text-lg font-bold">r/{community.name}</h1>
      </header>
      <section className="space-y-4 rounded-3xl border border-border bg-card p-5">
        <Hash size={32} className="text-accent" />
        <div>
          <h2 className="text-2xl font-black">{community.title}</h2>
          <p className="mt-2 text-sm text-muted">{community.description}</p>
        </div>
        <p className="text-sm">
          <strong>{community.memberCount}</strong> members
        </p>
        {community.createdBy.username && (
          <p className="text-xs text-muted">
            Created by{" "}
            <Link
              href={`/user/${encodeURIComponent(community.createdBy.username)}`}
              className="text-accent"
            >
              @{community.createdBy.username}
            </Link>
          </p>
        )}
        <div className="flex flex-wrap gap-2">
          {isAuthenticated ? (
            <>
              <button
                disabled={busy}
                onClick={join}
                className="secondary-button"
              >
                {busy ? (
                  <Loader2 size={16} className="animate-spin" />
                ) : community.isUserSubscribed ? (
                  <UserCheck size={16} />
                ) : (
                  <UserPlus size={16} />
                )}
                {community.isUserSubscribed
                  ? "Joined · Leave"
                  : "Join community"}
              </button>
              <Link
                href={`/compose?community=${encodeURIComponent(community.id)}`}
                className="primary-button"
              >
                Create a post
              </Link>
            </>
          ) : (
            <Link href="/login" className="secondary-button">
              Sign in to join
            </Link>
          )}
        </div>
        {error && (
          <p role="alert" className="text-sm text-red-500">
            {error}
          </p>
        )}
      </section>
      <CommunityPosts id={community.id} />
    </div>
  );
}
function CommunityPosts({ id }: { id: string }) {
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
      const result = await listCommunityPosts(id, page.current, 20);
      if (!mounted.current) return;
      setPosts((rows) => {
        const ids = new Set(rows.map((row) => row.id));
        return [
          ...rows,
          ...result.content.map(mapFeedPost).filter((row) => !ids.has(row.id)),
        ];
      });
      page.current += 1;
      setHasMore(!result.last);
    } catch (failure) {
      if (mounted.current)
        setError(
          failure instanceof Error ? failure.message : "Could not load posts.",
        );
    } finally {
      busy.current = false;
      if (mounted.current) setLoading(false);
    }
  }, [id]);
  useEffect(() => {
    mounted.current = true;
    void load();
    return () => {
      mounted.current = false;
    };
  }, [load]);
  return (
    <div className="space-y-4">
      {posts.map((post) => (
        <PostCard key={post.id} post={post} />
      ))}
      {!posts.length && !loading && !error && (
        <p className="py-12 text-center text-muted">
          Be the first to share something.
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
