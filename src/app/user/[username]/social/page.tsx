"use client";

import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import { Loader2, UserRound } from "lucide-react";
import {
  getUserByUsername,
  listUserFollowers,
  listUserFollowing,
  type UserProfile,
} from "@/lib/api";
import BackButton from "@/components/BackButton";
import LoadMore from "@/components/LoadMore";

function SocialPage() {
  const { username } = useParams<{ username: string }>();
  const params = useSearchParams();
  const following = params.get("tab") === "following";
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    let cancelled = false;
    getUserByUsername(username)
      .then((person) => {
        if (!cancelled) setProfile(person);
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
  }, [username]);
  return (
    <div className="space-y-5 py-6">
      <header className="flex items-center gap-3">
        <BackButton />
        <h1 className="text-xl font-bold">@{username}</h1>
      </header>
      <div className="flex gap-2">
        {["followers", "following"].map((tab) => (
          <Link
            key={tab}
            href={`/user/${encodeURIComponent(username)}/social?tab=${tab}`}
            className={`rounded-full px-5 py-2 text-sm font-semibold ${(tab === "following") === following ? "bg-accent text-white" : "bg-card text-muted"}`}
          >
            {tab === "following" ? "Following" : "Followers"}
            {profile
              ? ` · ${tab === "following" ? profile.followingCount || 0 : profile.followerCount || 0}`
              : ""}
          </Link>
        ))}
      </div>
      {error && (
        <p role="alert" className="text-sm text-red-500">
          {error}
        </p>
      )}
      {profile ? (
        <People
          key={`${profile.id}-${following}`}
          id={profile.id}
          following={following}
        />
      ) : (
        !error && <Loader2 className="mx-auto my-10 animate-spin" />
      )}
    </div>
  );
}
function People({ id, following }: { id: string; following: boolean }) {
  const [rows, setRows] = useState<UserProfile[]>([]);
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
      const result = await (following ? listUserFollowing : listUserFollowers)(
        id,
        page.current,
        30,
      );
      if (!mounted.current) return;
      setRows((old) => {
        const ids = new Set(old.map((row) => row.id));
        return [...old, ...result.content.filter((row) => !ids.has(row.id))];
      });
      setHasMore(!result.last);
      page.current += 1;
    } catch (failure) {
      if (mounted.current)
        setError(
          failure instanceof Error
            ? failure.message
            : "Could not load this list.",
        );
    } finally {
      busy.current = false;
      if (mounted.current) setLoading(false);
    }
  }, [id, following]);
  useEffect(() => {
    mounted.current = true;
    void load();
    return () => {
      mounted.current = false;
    };
  }, [load]);
  return (
    <div className="space-y-3">
      {rows.map((row) => (
        <Link
          key={row.id}
          href={`/user/${encodeURIComponent(row.username)}`}
          className="flex items-center gap-3 rounded-2xl border border-border bg-card p-4"
        >
          {row.avatarUrl ? (
            <img
              src={row.avatarUrl}
              alt=""
              className="h-12 w-12 rounded-full object-cover"
            />
          ) : (
            <UserRound size={24} className="text-accent" />
          )}
          <span>
            <strong className="text-sm">{row.displayName}</strong>
            <span className="block text-xs text-muted">@{row.username}</span>
          </span>
        </Link>
      ))}
      {!loading && !rows.length && !error && (
        <p className="py-12 text-center text-muted">No people yet.</p>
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
export default function UserSocialPage() {
  return (
    <Suspense fallback={<Loader2 className="mx-auto my-12 animate-spin" />}>
      <SocialPage />
    </Suspense>
  );
}
