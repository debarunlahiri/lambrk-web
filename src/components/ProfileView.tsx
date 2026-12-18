"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  Calendar,
  Globe,
  Loader2,
  MapPin,
  MessageCircle,
  Settings,
  UserPlus,
  UserCheck,
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import {
  followUser,
  getCurrentUser,
  getUserByUsername,
  getUserStories,
  listUserLoopMix,
  listUserPosts,
  unfollowUser,
  type UserProfile,
} from "@/lib/api";
import { mapFeedPost, type Post } from "@/lib/data";
import BackButton from "./BackButton";
import LoadMore from "./LoadMore";
import PostCard from "./PostCard";

export default function ProfileView({ username }: { username?: string }) {
  const { user, isAuthenticated } = useAuth();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [hasStories, setHasStories] = useState(false);
  const [tab, setTab] = useState<"posts" | "loopmix">("posts");
  useEffect(() => {
    let cancelled = false;
    const request = username ? getUserByUsername(username) : getCurrentUser();
    request
      .then((result) => {
        if (cancelled) return;
        setProfile(result);
        if (isAuthenticated) {
          void getUserStories(result.id)
            .then((stories) => {
              if (!cancelled) setHasStories(stories.length > 0);
            })
            .catch(() => {});
        }
      })
      .catch((failure: unknown) => {
        if (!cancelled)
          setError(
            failure instanceof Error
              ? failure.message
              : "Could not load this profile.",
          );
      });
    return () => {
      cancelled = true;
    };
  }, [username, isAuthenticated]);
  const own = profile?.id === user?.id;
  const follow = async () => {
    if (!profile || busy) return;
    setBusy(true);
    setError("");
    try {
      await (profile.followedByCurrentUser
        ? unfollowUser(profile.id)
        : followUser(profile.id));
      setProfile(await getUserByUsername(profile.username));
    } catch (failure) {
      setError(
        failure instanceof Error
          ? failure.message
          : "Could not update following.",
      );
    } finally {
      setBusy(false);
    }
  };
  if (!profile)
    return error ? (
      <p role="alert" className="py-12 text-center text-red-500">
        {error}
      </p>
    ) : (
      <Loader2 className="mx-auto my-12 animate-spin" />
    );
  return (
    <div className="flex flex-col gap-5 py-4">
      <header className="flex items-center gap-3">
        <BackButton />
        <h1 className="text-lg font-bold">{profile.displayName}</h1>
      </header>
      <section className="overflow-hidden rounded-3xl border border-border bg-card">
        <div className="h-36 bg-gradient-to-r from-accent/30 to-accent-2/30 sm:h-48">
          {profile.headerImageUrl && (
            <img
              src={profile.headerImageUrl}
              alt=""
              className="h-full w-full object-cover"
            />
          )}
        </div>
        <div className="space-y-4 p-5">
          <div className="flex items-end justify-between gap-3">
            <Link
              href={
                hasStories
                  ? `/stories/${profile.id}`
                  : own
                    ? "/settings/edit-profile"
                    : `/user/${encodeURIComponent(profile.username)}`
              }
              className={`-mt-14 flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-full border-4 border-card bg-surface text-2xl font-black ${hasStories ? "ring-2 ring-accent" : ""}`}
              aria-label={hasStories ? "View stories" : profile.displayName}
            >
              {profile.avatarUrl ? (
                <img
                  src={profile.avatarUrl}
                  alt=""
                  className="h-full w-full object-cover"
                />
              ) : (
                profile.displayName.slice(0, 2).toUpperCase()
              )}
            </Link>
            {own ? (
              <Link href="/settings/edit-profile" className="secondary-button">
                <Settings size={16} />
                Edit profile
              </Link>
            ) : isAuthenticated ? (
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={follow}
                  disabled={busy}
                  className="secondary-button"
                >
                  {busy ? (
                    <Loader2 size={16} className="animate-spin" />
                  ) : profile.followedByCurrentUser ? (
                    <UserCheck size={16} />
                  ) : (
                    <UserPlus size={16} />
                  )}
                  {profile.followedByCurrentUser ? "Following" : "Follow"}
                </button>
                <Link
                  href={`/messages?to=${encodeURIComponent(profile.username)}`}
                  className="secondary-button"
                  aria-label="Message"
                >
                  <MessageCircle size={18} />
                </Link>
              </div>
            ) : (
              <Link href="/login" className="secondary-button">
                Sign in to follow
              </Link>
            )}
          </div>
          <div>
            <h2 className="text-2xl font-black">{profile.displayName}</h2>
            <p className="text-sm text-muted">@{profile.username}</p>
          </div>
          {profile.bio && (
            <p className="whitespace-pre-wrap text-sm">{profile.bio}</p>
          )}
          <div className="flex flex-wrap gap-4 text-xs text-muted">
            {profile.location && (
              <span className="flex items-center gap-1">
                <MapPin size={14} />
                {profile.location}
              </span>
            )}
            {profile.website && /^https?:\/\//i.test(profile.website) && (
              <a
                href={profile.website}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1 text-accent"
              >
                <Globe size={14} />
                Website
              </a>
            )}
            {profile.createdAt && (
              <span className="flex items-center gap-1">
                <Calendar size={14} />
                Joined{" "}
                {new Date(profile.createdAt).toLocaleDateString(undefined, {
                  month: "long",
                  year: "numeric",
                })}
              </span>
            )}
          </div>
          <div className="flex gap-5 text-sm">
            <Link
              href={`/user/${encodeURIComponent(profile.username)}/social?tab=followers`}
            >
              <strong>{profile.followerCount || 0}</strong>{" "}
              <span className="text-muted">followers</span>
            </Link>
            <Link
              href={`/user/${encodeURIComponent(profile.username)}/social?tab=following`}
            >
              <strong>{profile.followingCount || 0}</strong>{" "}
              <span className="text-muted">following</span>
            </Link>
          </div>
          {error && (
            <p role="alert" className="text-sm text-red-500">
              {error}
            </p>
          )}
        </div>
      </section>
      <div className="flex gap-2" role="tablist" aria-label="Profile posts">
        {(["posts", "loopmix"] as const).map((key) => (
          <button
            key={key}
            role="tab"
            aria-selected={tab === key}
            onClick={() => setTab(key)}
            className={`rounded-full px-5 py-2 text-sm font-semibold ${tab === key ? "bg-accent text-white" : "bg-card text-muted"}`}
          >
            {key === "posts" ? "Posts" : "LoopMix"}
          </button>
        ))}
      </div>
      <ProfilePosts
        key={`${profile.id}-${tab}`}
        userId={profile.id}
        loopMix={tab === "loopmix"}
      />
    </div>
  );
}

function ProfilePosts({
  userId,
  loopMix,
}: {
  userId: string;
  loopMix: boolean;
}) {
  const [posts, setPosts] = useState<Post[]>([]);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(true);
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
        return [
          ...rows,
          ...result.content.map(mapFeedPost).filter((row) => !ids.has(row.id)),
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
  }, [userId, loopMix]);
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
      {!loading && !error && !posts.length && (
        <p className="py-12 text-center text-muted">
          No {loopMix ? "LoopMix videos" : "posts"} yet.
        </p>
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
