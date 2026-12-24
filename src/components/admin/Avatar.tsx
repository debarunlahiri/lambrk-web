"use client";

/* eslint-disable @next/next/no-img-element -- uploads come from the API's own address */
import { useState } from "react";
import { mediaUrl } from "@/lib/admin/client";
import { initials } from "@/lib/admin/format";

export interface Person {
  username: string;
  displayName?: string | null;
  avatarUrl?: string | null;
}

/** A person's picture, or their initials when there is none or it can't be loaded. */
export default function Avatar({ person, className = "h-9 w-9 text-xs" }: { person: Person; className?: string }) {
  // The address that failed, so a new picture is tried again.
  const [broken, setBroken] = useState<string | null>(null);
  const url = person.avatarUrl;
  return (
    <span
      aria-hidden
      className={`flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-accent/15 font-bold text-accent ${className}`}
    >
      {url && url !== broken ? (
        <img src={mediaUrl(url)} alt="" className="h-full w-full object-cover" onError={() => setBroken(url)} />
      ) : (
        initials(person.displayName || person.username)
      )}
    </span>
  );
}

/** A person in a table cell: picture, name and username. */
export function PersonCell({ person, children }: { person: Person; children?: React.ReactNode }) {
  return (
    <div className="flex min-w-44 items-center gap-3">
      <Avatar person={person} />
      <div className="min-w-0">
        {children ?? <p className="font-semibold">{person.displayName || person.username}</p>}
        <p className="text-muted">@{person.username}</p>
      </div>
    </div>
  );
}
