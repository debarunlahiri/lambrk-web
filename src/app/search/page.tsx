"use client";

import { Suspense, useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Clock, Loader2, Search, X } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { advancedSearch, type SearchResponse } from "@/lib/api";
import { mapFeedPost } from "@/lib/data";
import PostCard from "@/components/PostCard";

const tabs = [
  { key: "all", label: "All" },
  { key: "posts", label: "Posts" },
  { key: "loopmix", label: "LoopMix" },
  { key: "users", label: "People" },
  { key: "communities", label: "Communities" },
  { key: "comments", label: "Comments" },
];
function SearchScreen() {
  const params = useSearchParams();
  const router = useRouter();
  const { user } = useAuth();
  const query = params.get("q") || "";
  const requestedType = params.get("type") || "all";
  const type = tabs.some((tab) => tab.key === requestedType)
    ? requestedType
    : "all";
  const [input, setInput] = useState(query);
  const [result, setResult] = useState<SearchResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [recent, setRecent] = useState<string[]>([]);
  const recentKey = `lambrk_recent_searches_${user?.id || "guest"}`;
  useEffect(() => {
    queueMicrotask(() => {
      setInput(query);
      try {
        const rows = JSON.parse(localStorage.getItem(recentKey) || "[]");
        setRecent(
          Array.isArray(rows)
            ? rows
                .filter((row): row is string => typeof row === "string")
                .slice(0, 10)
            : [],
        );
      } catch {
        setRecent([]);
      }
    });
  }, [query, recentKey]);
  useEffect(() => {
    if (!query.trim()) return;
    let cancelled = false;
    queueMicrotask(() => {
      if (!cancelled) {
        setLoading(true);
        setError("");
      }
    });
    advancedSearch({ query, type })
      .then((data) => {
        if (!cancelled) setResult(data);
      })
      .catch((failure: unknown) => {
        if (!cancelled)
          setError(
            failure instanceof Error
              ? failure.message
              : "Search is unavailable.",
          );
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [query, type]);
  const search = (value: string, nextType = type) => {
    const text = value.trim().slice(0, 100);
    if (!text) return;
    const history = [text, ...recent.filter((row) => row !== text)].slice(
      0,
      10,
    );
    localStorage.setItem(recentKey, JSON.stringify(history));
    setRecent(history);
    router.replace(`/search?q=${encodeURIComponent(text)}&type=${nextType}`);
  };
  const submit = (event: FormEvent) => {
    event.preventDefault();
    search(input);
  };
  return (
    <div className="space-y-5 py-6">
      <h1 className="text-2xl font-black">Search Lambrk</h1>
      <form onSubmit={submit} className="flex gap-2">
        <input
          value={input}
          maxLength={100}
          onChange={(event) => setInput(event.target.value)}
          aria-label="Search"
          placeholder="People, posts, communities…"
          className="field"
        />
        <button className="primary-button" aria-label="Search">
          <Search size={18} />
        </button>
      </form>
      {!query ? (
        <section className="space-y-3">
          <h2 className="flex items-center gap-2 text-sm font-semibold">
            <Clock size={16} />
            Recent searches
          </h2>
          {recent.map((row) => (
            <div key={row} className="flex gap-3 rounded-xl bg-card p-3">
              <button
                onClick={() => search(row)}
                className="flex-1 text-left text-sm"
              >
                {row}
              </button>
              <button
                aria-label={`Remove ${row}`}
                onClick={() => {
                  const rows = recent.filter((value) => value !== row);
                  setRecent(rows);
                  localStorage.setItem(recentKey, JSON.stringify(rows));
                }}
              >
                <X size={16} />
              </button>
            </div>
          ))}
          {!recent.length && (
            <p className="text-sm text-muted">
              Try a name, caption or community.
            </p>
          )}
        </section>
      ) : (
        <>
          <div
            className="flex gap-2 overflow-x-auto pb-2"
            role="tablist"
            aria-label="Search type"
          >
            {tabs.map((tab) => (
              <button
                key={tab.key}
                role="tab"
                aria-selected={type === tab.key}
                onClick={() => search(query, tab.key)}
                className={`shrink-0 rounded-full px-4 py-2 text-sm font-semibold ${type === tab.key ? "bg-accent text-white" : "bg-card text-muted"}`}
              >
                {tab.label}
              </button>
            ))}
          </div>
          {loading ? (
            <Loader2 className="mx-auto my-10 animate-spin text-muted" />
          ) : error ? (
            <p role="alert" className="text-sm text-red-500">
              {error}
            </p>
          ) : (
            result && (
              <div className="space-y-4">
                {result.users.map((person) => (
                  <Link
                    href={`/user/${encodeURIComponent(person.username)}`}
                    key={person.id}
                    className="block rounded-2xl border border-border bg-card p-4"
                  >
                    <strong>{person.displayName}</strong>
                    <p className="text-sm text-muted">@{person.username}</p>
                    {person.bio && <p className="mt-2 text-sm">{person.bio}</p>}
                  </Link>
                ))}
                {result.communities.map((group) => (
                  <Link
                    key={group.id}
                    href={`/community/${encodeURIComponent(group.name)}`}
                    className="block rounded-2xl border border-border bg-card p-4"
                  >
                    <strong>r/{group.name}</strong>
                    <p className="mt-1 text-sm text-muted">
                      {group.description}
                    </p>
                  </Link>
                ))}
                {result.posts.map((post) => (
                  <PostCard key={post.id} post={mapFeedPost(post)} />
                ))}
                {result.comments.map((comment) => (
                  <Link
                    href={`/post/${comment.postId}`}
                    key={comment.id}
                    className="block rounded-2xl border border-border bg-card p-4"
                  >
                    <p className="text-xs text-muted">
                      @{comment.author.username} commented
                    </p>
                    <p className="mt-2 text-sm">{comment.content}</p>
                  </Link>
                ))}
                {result.metadata.totalResults === 0 && (
                  <p className="py-10 text-center text-muted">
                    No results for “{query}”.
                  </p>
                )}
              </div>
            )
          )}
        </>
      )}
    </div>
  );
}
export default function SearchPage() {
  return (
    <Suspense fallback={<Loader2 className="mx-auto my-12 animate-spin" />}>
      <SearchScreen />
    </Suspense>
  );
}
