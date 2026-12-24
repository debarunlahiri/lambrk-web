"use client";

import { useState, useSyncExternalStore, type FormEvent } from "react";
import { Globe, Plus, Trash2 } from "lucide-react";
import { Badge, Button, Card, ErrorBar, inputClass } from "@/components/admin/ui";
import { saveOrigins } from "@/lib/admin/api";
import { useAction } from "@/lib/admin/hooks";

const never = () => () => {};

/** The web addresses the admin may be opened from. */
export default function OriginsForm({ saved, onSaved }: { saved: string[]; onSaved: () => void }) {
  const [list, setList] = useState(saved);
  const [adding, setAdding] = useState("");
  const action = useAction(onSaved);
  const here = useSyncExternalStore(never, () => window.location.origin, () => "");
  const changed = list.join() !== saved.join();

  const add = (e: FormEvent) => {
    e.preventDefault();
    const address = adding.trim().replace(/\/+$/, "");
    if (address && !list.includes(address)) setList([...list, address]);
    setAdding("");
  };

  return (
    <Card className="overflow-hidden">
      <div className="border-b border-border p-5">
        <h2 className="font-bold">Allowed web addresses</h2>
        <p className="text-sm text-muted">The admin only works when opened from one of these.</p>
      </div>
      <ul className="divide-y divide-border">
        {list.map((address) => (
          <li key={address} className="flex items-center gap-3 px-5 py-3">
            <Globe size={16} className="shrink-0 text-muted" />
            <code className="mr-auto min-w-0 break-all text-sm">{address}</code>
            {address === here ? (
              <Badge tone="good">In use now</Badge>
            ) : (
              <>
                {!saved.includes(address) && <Badge tone="warn">Not saved</Badge>}
                <Button aria-label={`Remove ${address}`} onClick={() => setList(list.filter((a) => a !== address))}>
                  <Trash2 size={15} />
                </Button>
              </>
            )}
          </li>
        ))}
      </ul>
      <form onSubmit={add} className="flex gap-2 border-t border-border p-5">
        <input
          type="url"
          aria-label="Address to add"
          placeholder="https://…"
          value={adding}
          onChange={(e) => setAdding(e.target.value)}
          className={inputClass}
        />
        <Button type="submit" disabled={!adding.trim()}>
          <Plus size={15} /> Add
        </Button>
      </form>
      <div className="flex flex-col gap-3 border-t border-border p-5">
        <ErrorBar message={action.error} />
        <div className="flex flex-wrap items-center justify-end gap-2">
          <span className="mr-auto text-sm text-muted">{changed ? "Changes not saved yet" : "Saved"}</span>
          {changed && <Button onClick={() => setList(saved)}>Undo</Button>}
          <Button
            tone="primary"
            busy={!!action.busy}
            disabled={!changed || !list.length}
            onClick={() => action.run("origins", async () => setList((await saveOrigins(list)).allowedOrigins))}
          >
            Save addresses
          </Button>
        </div>
      </div>
    </Card>
  );
}
