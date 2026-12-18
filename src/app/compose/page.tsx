"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { Loader2 } from "lucide-react";
import MediaComposer from "@/components/MediaComposer";
import type { ComposeKind } from "@/lib/drafts";

function Composer() {
  const params = useSearchParams();
  const requested = params.get("kind") || "post";
  const kind: ComposeKind = ["post", "video", "loopmix", "story"].includes(
    requested,
  )
    ? (requested as ComposeKind)
    : "post";
  return (
    <MediaComposer
      key={params.get("draft") || kind}
      initialKind={kind}
      draftId={params.get("draft") || undefined}
      initialCommunityId={params.get("community") || undefined}
    />
  );
}
export default function ComposePage() {
  return (
    <Suspense fallback={<Loader2 className="mx-auto my-12 animate-spin" />}>
      <Composer />
    </Suspense>
  );
}
