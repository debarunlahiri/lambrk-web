"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Hash, Plus, Search } from "lucide-react";
import {
  listTrendingCommunities,
  searchCommunities,
  type Community,
} from "@/lib/api";
import { useAuth } from "@/contexts/AuthContext";
import LoadMore from "@/components/LoadMore";

export default function ExplorePage() {
  const [query, setQuery] = useState("");
  const [search, setSearch] = useState("");
  const { isAuthenticated } = useAuth();
  useEffect(() => {
    const timer = setTimeout(() => setSearch(query.trim()), 350);
    return () => clearTimeout(timer);
  }, [query]);
  return (
    <div className="space-y-5 py-6">
      <header className="flex items-center justify-between gap-3">
        <h1 className="text-2xl font-black">Explore communities</h1>
        {isAuthenticated && (
          <Link href="/create-community" className="secondary-button">
            <Plus size={16} />
            Create
          </Link>
        )}
      </header>
      <label className="relative block">
        <Search
          size={18}
          className="absolute left-4 top-1/2 -translate-y-1/2 text-muted"
        />
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search communities"
          aria-label="Search communities"
          className="field pl-12"
        />
      </label>
      <Communities key={search} query={search} />
    </div>
  );
}
function Communities({ query }: { query: string }) {
  const [rows, setRows] = useState<Community[]>([]);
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
      const result = query
        ? await searchCommunities(query, page.current, 20)
        : await listTrendingCommunities(page.current, 20);
      if (!mounted.current) return;
      setRows((current) => {
        const ids = new Set(current.map((row) => row.id));
        return [
          ...current,
          ...result.content.filter((row) => !ids.has(row.id)),
        ];
      });
      page.current += 1;
      setHasMore(!result.last);
    } catch (failure) {
      if (mounted.current)
        setError(
          failure instanceof Error
            ? failure.message
            : "Could not load communities.",
        );
    } finally {
      busy.current = false;
      if (mounted.current) setLoading(false);
    }
  }, [query]);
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
          href={`/community/${encodeURIComponent(row.name)}`}
          className="flex gap-4 rounded-2xl border border-border bg-card p-5"
        >
          <Hash className="shrink-0 text-accent" />
          <span>
            <strong>c/{row.name}</strong>
            <span className="mt-1 block text-sm text-muted">
              {row.description}
            </span>
            <span className="mt-2 block text-xs text-muted">
              {row.memberCount} members
            </span>
          </span>
        </Link>
      ))}
      {!loading && !error && !rows.length && (
        <p className="py-12 text-center text-muted">No communities found.</p>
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
