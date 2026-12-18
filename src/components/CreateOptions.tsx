"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Clapperboard,
  FilePenLine,
  Film,
  ImagePlus,
  Plus,
  CirclePlus,
} from "lucide-react";
import Modal from "./Modal";

const options = [
  {
    label: "Post",
    description: "Share photos, GIFs and videos",
    href: "/compose",
    icon: ImagePlus,
  },
  {
    label: "Story",
    description: "Share a moment for 24 hours",
    href: "/stories/create",
    icon: CirclePlus,
  },
  {
    label: "LoopMix",
    description: "Post a video to LoopMix",
    href: "/compose?kind=loopmix",
    icon: Clapperboard,
  },
  {
    label: "Video",
    description: "Share a video in the feed",
    href: "/compose?kind=video",
    icon: Film,
  },
  {
    label: "Drafts",
    description: "Finish a post or retry an upload",
    href: "/drafts",
    icon: FilePenLine,
  },
];
export default function CreateOptions() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="flex w-full items-center gap-3 rounded-3xl border border-border bg-card p-5 text-left"
      >
        <Plus className="text-accent" />
        <span className="font-semibold">Share something</span>
      </button>
      {open && (
        <Modal title="Create" onClose={() => setOpen(false)}>
          <div className="grid gap-2">
            {options.map(({ label, description, href, icon: Icon }) => (
              <Link
                key={label}
                href={href}
                onClick={() => setOpen(false)}
                className="flex items-center gap-4 rounded-2xl p-4 hover:bg-surface"
              >
                <Icon className="text-accent" />
                <span>
                  <strong className="block">{label}</strong>
                  <span className="text-sm text-muted">{description}</span>
                </span>
              </Link>
            ))}
          </div>
        </Modal>
      )}
    </>
  );
}
