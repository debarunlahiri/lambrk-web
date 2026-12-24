"use client";

import { useState } from "react";
import Link from "next/link";
import { Check, Copy } from "lucide-react";
import { Button } from "@/components/admin/ui";

/** The one time a key can be read. */
export default function NewKeyNotice({ value, onDone }: { value: string; onDone: () => void }) {
  const [copied, setCopied] = useState("");
  return (
    <div role="status" className="flex flex-col gap-2 rounded-xl bg-green-500/10 p-3 text-sm">
      <p className="font-semibold">Copy this key now. It won&apos;t be shown again.</p>
      <code className="break-all rounded-lg bg-card px-3 py-2">{value}</code>
      <div className="flex flex-wrap items-center gap-2">
        <Button onClick={() => navigator.clipboard.writeText(value).then(() => setCopied(value))}>
          {copied === value ? <Check size={15} /> : <Copy size={15} />}
          {copied === value ? "Copied" : "Copy"}
        </Button>
        <Button onClick={onDone}>Done</Button>
        <Link href="/admin/api-keys" className="ml-auto font-semibold text-accent">
          See all keys
        </Link>
      </div>
    </div>
  );
}
