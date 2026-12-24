"use client";

import { useEffect, useMemo, useState } from "react";
import { notFound, useParams } from "next/navigation";
import { Loader2 } from "lucide-react";
import OpenInApp from "@/components/OpenInApp";
import ProfileView from "@/components/ProfileView";
import { nodeRequest } from "@/lib/api/node";
import { recordLink } from "@/lib/linkEvents";
import PostDetail from "../post/[id]/PostDetail";

/** A post's share code has a hyphen, which a username can't have. */
const CODE = /^[A-Za-z0-9]{4}-[A-Za-z0-9]{4}$/;
const USERNAME = /^[A-Za-z0-9_]{3,30}$/;

/** Short share links: lambrk.com/username and lambrk.com/k3Tq-9fZa. The address stays short. */
export default function ShortLinkPage() {
  const { handle } = useParams<{ handle: string }>();
  useEffect(() => {
    recordLink("OPEN", window.location.href);
  }, [handle]);
  if (!CODE.test(handle) && !USERNAME.test(handle)) notFound();
  return (
    <>
      <OpenInApp />
      {CODE.test(handle) ? <ShortPost key={handle} code={handle} /> : <ProfileView key={handle} username={handle} />}
    </>
  );
}

function ShortPost({ code }: { code: string }) {
  const [id, setId] = useState<string | null>(null);
  const [missing, setMissing] = useState(false);

  useEffect(() => {
    let current = true;
    nodeRequest<{ post: { id: string } }>(`/api/posts/${encodeURIComponent(code)}`)
      .then((found) => current && setId(found.post.id))
      .catch(() => current && setMissing(true));
    return () => {
      current = false;
    };
  }, [code]);

  const params = useMemo(() => (id ? Promise.resolve({ id }) : null), [id]);
  if (missing) return <p className="py-16 text-center text-muted">This post isn&apos;t available.</p>;
  if (!params) return <Loader2 aria-label="Loading" className="mx-auto my-16 animate-spin" />;
  return <PostDetail params={params} />;
}
