"use client";

/* eslint-disable @next/next/no-img-element -- a small static icon */
import { useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";

/** How a phone shows the notification: a line when folded away, the whole text when opened out. */
export default function NotificationPreview({ title, body }: { title: string; body: string }) {
  const [open, setOpen] = useState(true);
  return (
    <div className="rounded-2xl bg-surface p-3 text-sm">
      <div className="flex items-center gap-2 text-xs text-muted">
        <img src="/lambrk.png" alt="" className="h-4 w-4 rounded-full" />
        <span className="font-semibold">Lambrk</span>
        <span>· now</span>
        <button
          type="button"
          aria-expanded={open}
          aria-label={open ? "Fold the preview away" : "Open the preview out"}
          onClick={() => setOpen(!open)}
          className="ml-auto rounded-full bg-card p-1 hover:text-foreground"
        >
          {open ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
        </button>
      </div>
      <p className={`mt-1.5 break-words font-bold ${open ? "" : "truncate"} ${title ? "" : "text-muted"}`}>
        {title || "Your title"}
      </p>
      <p
        className={`break-words ${open ? "max-h-72 overflow-auto whitespace-pre-wrap" : "truncate"} ${body ? "" : "text-muted"}`}
      >
        {body || "Your message"}
      </p>
    </div>
  );
}
