"use client";

import { useState, type FormEvent } from "react";
import Avatar from "@/components/admin/Avatar";
import PasswordField from "@/components/admin/settings/PasswordField";
import SettingsRow from "@/components/admin/settings/SettingsRow";
import { Button, Card, ErrorBar, inputClass } from "@/components/admin/ui";
import { saveAccount } from "@/lib/admin/api";
import { endAdminSession } from "@/lib/admin/client";
import { useAction } from "@/lib/admin/hooks";

const MIN_PASSWORD = 8;

export default function AccountForm({ email: saved }: { email: string }) {
  const [email, setEmail] = useState(saved);
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [again, setAgain] = useState("");
  // The session names the old account, so a change ends it.
  const action = useAction(endAdminSession);
  const changed = email.trim().toLowerCase() !== saved || !!next;
  const missing = !changed
    ? "Nothing changed yet"
    : next && next.length < MIN_PASSWORD
      ? `The new password needs ${MIN_PASSWORD} characters`
      : next && next !== again
        ? "The new passwords don't match"
        : !current
          ? "Enter your current password"
          : "";

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (missing) return;
    action.run("account", () => saveAccount({ currentPassword: current, email, newPassword: next }));
  };

  return (
    <Card className="overflow-hidden">
      <div className="flex items-center gap-3 border-b border-border bg-surface/50 p-5">
        <Avatar person={{ username: saved }} className="h-12 w-12 text-base" />
        <div className="min-w-0">
          <p className="break-all font-semibold">{saved}</p>
          <p className="text-sm text-muted">Administrator</p>
        </div>
      </div>
      <form onSubmit={submit} className="divide-y divide-border">
        <SettingsRow title="Email" detail="What you sign in with.">
          <input
            type="email"
            required
            aria-label="Email"
            autoComplete="username"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={inputClass}
          />
        </SettingsRow>
        <SettingsRow title="Password" detail="Leave empty to keep the one you have.">
          <PasswordField
            label="New password"
            note={`At least ${MIN_PASSWORD} characters`}
            autoComplete="new-password"
            value={next}
            onChange={(e) => setNext(e.target.value)}
          />
          {next && (
            <PasswordField
              label="New password again"
              autoComplete="new-password"
              value={again}
              onChange={(e) => setAgain(e.target.value)}
            />
          )}
        </SettingsRow>
        <SettingsRow title="Confirm it's you" detail="Needed for any change here.">
          <PasswordField
            label="Current password"
            autoComplete="current-password"
            value={current}
            onChange={(e) => setCurrent(e.target.value)}
          />
        </SettingsRow>
        <div className="flex flex-col gap-3 p-5">
          <ErrorBar message={action.error} />
          <div className="flex flex-wrap items-center justify-end gap-3">
            <span className="mr-auto text-sm text-muted">{missing || "You will be asked to sign in again."}</span>
            <Button type="submit" tone="primary" busy={!!action.busy} disabled={!!missing}>
              Save changes
            </Button>
          </div>
        </div>
      </form>
    </Card>
  );
}
