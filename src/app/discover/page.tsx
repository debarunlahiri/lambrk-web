"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Compass, Hash } from "lucide-react";
import { listTrendingCommunities, type Community } from "@/lib/api";
import { FeedStream } from "@/components/Feed";

export default function DiscoverPage() {
  const [tab, setTab] = useState("trending");
  const [communities, setCommunities] = useState<Community[]>([]);
  useEffect(() => {
    let cancelled = false;
    listTrendingCommunities(0, 8)
      .then((page) => {
        if (!cancelled) setCommunities(page.content);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);
  return (
    <div className="space-y-5 py-6">
      <h1 className="flex items-center gap-3 text-2xl font-black">
        <Compass className="text-accent" />
        Discover
      </h1>
      <p className="text-sm text-muted">Popular posts and communities.</p>
      {communities.length > 0 && (
        <div className="flex gap-2 overflow-x-auto pb-2">
          {communities.map((community) => (
            <Link
              key={community.id}
              href={`/community/${encodeURIComponent(community.name)}`}
              className="flex shrink-0 items-center gap-2 rounded-full border border-border bg-card px-4 py-2 text-sm"
            >
              <Hash size={14} />
              {community.name}
            </Link>
          ))}
        </div>
      )}
      <div className="flex gap-2" role="tablist" aria-label="Discovery feed">
        {["trending", "popular"].map((key) => (
          <button
            key={key}
            role="tab"
            aria-selected={tab === key}
            onClick={() => setTab(key)}
            className={`rounded-full px-5 py-2 text-sm font-semibold ${tab === key ? "bg-accent text-white" : "bg-card text-muted"}`}
          >
            {key === "trending" ? "Trending today" : "Popular"}
          </button>
        ))}
      </div>
      <FeedStream key={tab} sort={tab === "trending" ? "trending" : "top"} />
    </div>
  );
}
