"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Plus, UserRound } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { getStoryTray, type StoryTrayItem } from "@/lib/api";
import { absoluteMediaUrl } from "@/lib/api/node";

export default function StoryTray() {
  const { user } = useAuth();
  const [items, setItems] = useState<StoryTrayItem[]>([]);
  const [error, setError] = useState("");
  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    const refresh = () => {
      if (document.hidden) return;
      getStoryTray()
        .then((rows) => {
          if (!cancelled) {
            setItems(rows);
            setError("");
          }
        })
        .catch(() => {
          if (!cancelled)
            setError("Stories could not load. Refresh to try again.");
        });
    };
    refresh();
    const timer = setInterval(refresh, 60000);
    return () => {
      cancelled = true;
      clearInterval(timer);
    };
  }, [user]);
  if (!user) return null;
  return (
    <section
      aria-label="Stories"
      className="rounded-3xl border border-border bg-card p-4"
    >
      <div className="flex gap-4 overflow-x-auto pb-2">
        <Link
          href="/stories/create"
          className="flex w-16 shrink-0 flex-col items-center gap-2 text-center text-xs"
        >
          <span className="flex h-14 w-14 items-center justify-center rounded-full border-2 border-dashed border-accent text-accent">
            <Plus size={24} />
          </span>
          Your story
        </Link>
        {items.map((row) => (
          <Link
            href={`/stories/${row.user.id}`}
            key={row.user.id}
            className="flex w-16 shrink-0 flex-col items-center gap-2 text-center text-xs"
          >
            <span
              className={`flex h-14 w-14 items-center justify-center rounded-full border-2 p-0.5 ${row.hasUnseen ? "border-accent" : "border-border"}`}
            >
              {row.user.avatarUrl ? (
                <img
                  src={absoluteMediaUrl(row.user.avatarUrl) || ""}
                  alt=""
                  className="h-full w-full rounded-full object-cover"
                />
              ) : (
                <UserRound size={28} className="text-muted" />
              )}
            </span>
            <span className="w-full truncate">
              {row.user.id === user.id
                ? "You"
                : row.user.displayName || row.user.username}
            </span>
          </Link>
        ))}
      </div>
      {error && <p className="mt-2 text-xs text-muted">{error}</p>}
    </section>
  );
}
