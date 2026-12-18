"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Check, Loader2, Plus, Trash2, UserRound } from "lucide-react";
import BackButton from "@/components/BackButton";
import Modal from "@/components/Modal";
import { useAuth } from "@/contexts/AuthContext";

export default function AccountsPage() {
  const { user, savedAccounts, switchAccount, removeAccount, saveAccount } =
    useAuth();
  const router = useRouter();
  const [busy, setBusy] = useState<string | null>(null);
  const [removing, setRemoving] = useState<string | null>(null);
  const [error, setError] = useState("");
  const select = async (id: string) => {
    if (busy) return;
    setBusy(id);
    setError("");
    try {
      await switchAccount(id);
      router.replace("/");
    } catch (failure) {
      setError(
        failure instanceof Error
          ? failure.message
          : "Could not switch accounts.",
      );
    } finally {
      setBusy(null);
    }
  };
  return (
    <div className="mx-auto flex max-w-lg flex-col gap-5 py-6">
      <div className="flex items-center gap-3">
        <BackButton />
        <h1 className="text-2xl font-black">Accounts</h1>
      </div>
      <p className="text-sm text-muted">
        Saved logins stay on this browser. Remove any you no longer want to keep
        here.
      </p>
      {error && (
        <p role="alert" className="text-sm text-red-500">
          {error}
        </p>
      )}
      {savedAccounts.map((account) => (
        <div
          key={account.user.id}
          className="flex items-center gap-3 rounded-2xl border border-border bg-card p-4"
        >
          <button
            disabled={!!busy || !account.refreshToken}
            onClick={() => select(account.user.id)}
            className="flex min-w-0 flex-1 items-center gap-3 text-left disabled:opacity-60"
          >
            <UserRound size={24} className="shrink-0 text-accent" />
            <span className="min-w-0">
              <strong className="block truncate">
                {account.user.displayName}
              </strong>
              <span className="text-sm text-muted">
                @{account.user.username}
                {!account.refreshToken ? " · Sign in again" : ""}
              </span>
            </span>
            {user?.id === account.user.id && (
              <Check size={18} className="ml-auto text-accent" />
            )}
            {busy === account.user.id && (
              <Loader2 size={18} className="animate-spin" />
            )}
          </button>
          {!account.refreshToken && (
            <Link href="/login?add=1" className="text-sm text-accent">
              Sign in
            </Link>
          )}
          <button
            onClick={() => setRemoving(account.user.id)}
            aria-label={`Forget ${account.user.username}`}
            className="rounded-full p-2 text-muted hover:bg-surface"
          >
            <Trash2 size={18} />
          </button>
        </div>
      ))}
      {user &&
        !savedAccounts.some((account) => account.user.id === user.id) && (
          <button onClick={saveAccount} className="secondary-button">
            Save @{user.username} on this browser
          </button>
        )}
      <Link href="/login?add=1" className="primary-button">
        <Plus size={18} />
        Add an account
      </Link>
      {removing && (
        <Modal
          title="Forget this saved login?"
          onClose={() => setRemoving(null)}
        >
          <p className="mb-5 text-sm text-muted">
            The account stays active if you are using it now. You will need to
            sign in again after signing out.
          </p>
          <button
            className="primary-button w-full"
            onClick={async () => {
              await removeAccount(removing);
              setRemoving(null);
            }}
          >
            Forget login
          </button>
        </Modal>
      )}
    </div>
  );
}
