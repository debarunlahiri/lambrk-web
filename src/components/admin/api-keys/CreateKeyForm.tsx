"use client";

import { useState, type FormEvent } from "react";
import { KeyRound } from "lucide-react";
import NewKeyNotice from "@/components/admin/api-keys/NewKeyNotice";
import { Button, Card, ErrorBar, inputClass, Select } from "@/components/admin/ui";
import { createApiKey, type ApiInfo } from "@/lib/admin/api";
import { useAction } from "@/lib/admin/hooks";

const lifetimes = [
  { days: 30, label: "30 days" },
  { days: 90, label: "90 days" },
  { days: 365, label: "1 year" },
  { days: 0, label: "Never expires" },
];

/** Makes a key, and shows it the one time it can be read. */
export default function CreateKeyForm({ apis, onCreated }: { apis: ApiInfo[]; onCreated: () => void }) {
  const [name, setName] = useState("");
  const [scopes, setScopes] = useState<string[]>([]);
  const [days, setDays] = useState(90);
  const [key, setKey] = useState("");
  const action = useAction(onCreated);

  const create = async (event: FormEvent) => {
    event.preventDefault();
    await action.run("create", async () => {
      const made = await createApiKey({ name: name.trim(), scopes, expiresInDays: days });
      setKey(made.key);
      setName("");
      setScopes([]);
    });
  };

  return (
    <Card className="flex flex-col gap-4 p-5">
      <h2 className="flex items-center gap-2 font-bold">
        <KeyRound size={16} /> New key
      </h2>
      <ErrorBar message={action.error} />
      {key && <NewKeyNotice value={key} onDone={() => setKey("")} />}
      <form onSubmit={create} className="flex flex-col gap-4 text-sm">
        <div className="grid gap-3 sm:grid-cols-[1fr_12rem]">
          <label className="flex flex-col gap-1 font-semibold">
            Who it is for
            <input maxLength={60} value={name} onChange={(e) => setName(e.target.value)} className={inputClass} />
          </label>
          <label className="flex flex-col gap-1 font-semibold">
            Expires
            <Select value={days} onChange={(e) => setDays(Number(e.target.value))}>
              {lifetimes.map((l) => (
                <option key={l.days} value={l.days}>
                  {l.label}
                </option>
              ))}
            </Select>
          </label>
        </div>
        <fieldset className="flex flex-wrap gap-2">
          <legend className="mb-2 font-semibold">It can call</legend>
          {apis.map((api) => (
            <label
              key={api.id}
              className="flex cursor-pointer items-center gap-2 rounded-xl border border-border px-3 py-2 has-checked:border-accent has-checked:bg-accent/10"
            >
              <input
                type="checkbox"
                checked={scopes.includes(api.id)}
                onChange={(e) =>
                  setScopes((old) => (e.target.checked ? [...old, api.id] : old.filter((id) => id !== api.id)))
                }
              />
              {api.name}
              {!api.external && <span className="text-xs text-muted">(internal now)</span>}
            </label>
          ))}
        </fieldset>
        {apis.some((api) => api.method === "POST" && scopes.includes(api.id)) && (
          <p className="rounded-xl bg-amber-500/10 px-3 py-2">
            This key will be able to notify every install of the app. Keep it as safe as a password, and give it an
            expiry.
          </p>
        )}
        <Button
          type="submit"
          tone="primary"
          busy={action.busy === "create"}
          disabled={!name.trim() || !scopes.length}
          className="self-end"
        >
          Create key
        </Button>
      </form>
    </Card>
  );
}
