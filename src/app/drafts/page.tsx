"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { FilePenLine, Loader2, Trash2 } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { deleteDraft, listDrafts, type Draft } from "@/lib/drafts";
import BackButton from "@/components/BackButton";
import Modal from "@/components/Modal";

export default function DraftsPage() {
  const { user } = useAuth();
  const [drafts, setDrafts] = useState<Draft[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [removing, setRemoving] = useState<Draft | null>(null);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    listDrafts(user.id)
      .then((rows) => {
        if (!cancelled) setDrafts(rows);
      })
      .catch((failure: unknown) => {
        if (!cancelled)
          setError(
            failure instanceof Error
              ? failure.message
              : "Could not load drafts.",
          );
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [user]);
  const remove = async () => {
    if (!removing || !user || busy) return;
    setBusy(true);
    try {
      await deleteDraft(removing.id, user.id);
      setDrafts((rows) => rows.filter((row) => row.id !== removing.id));
      setRemoving(null);
    } catch (failure) {
      setError(
        failure instanceof Error
          ? failure.message
          : "Could not delete this draft.",
      );
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="flex flex-col gap-5 py-6">
      <header className="flex items-center gap-3">
        <BackButton />
        <h1 className="text-2xl font-black">Drafts</h1>
      </header>
      <p className="text-sm text-muted">
        Saved on this browser. Open a draft to finish it or retry an upload.
      </p>
      {loading && <Loader2 className="animate-spin text-muted" />}
      {error && (
        <p role="alert" className="text-sm text-red-500">
          {error}
        </p>
      )}
      {!loading && !drafts.length && (
        <p className="rounded-2xl bg-card p-8 text-center text-muted">
          No drafts yet.
        </p>
      )}
      {drafts.map((draft) => (
        <div
          key={draft.id}
          className="flex gap-4 rounded-2xl border border-border bg-card p-4"
        >
          <FilePenLine className="shrink-0 text-accent" />
          <Link
            href={`/compose?draft=${encodeURIComponent(draft.id)}`}
            className="min-w-0 flex-1"
          >
            <strong className="block truncate">
              {draft.content || `Untitled ${draft.kind}`}
            </strong>
            <p className="mt-1 text-xs text-muted">
              {draft.files.length} file(s) ·{" "}
              {new Date(draft.updatedAt).toLocaleString()}
            </p>
          </Link>
          <button
            type="button"
            onClick={() => setRemoving(draft)}
            aria-label="Delete draft"
            className="self-start rounded-full p-2 hover:bg-surface"
          >
            <Trash2 size={18} />
          </button>
        </div>
      ))}
      <Link href="/compose" className="primary-button self-start">
        Create a post
      </Link>
      {removing && (
        <Modal title="Delete this draft?" onClose={() => setRemoving(null)}>
          <p className="mb-5 text-sm text-muted">
            Its saved media will be removed from this browser.
          </p>
          <button
            onClick={remove}
            disabled={busy}
            className="primary-button w-full"
          >
            {busy && <Loader2 size={18} className="animate-spin" />}Delete draft
          </button>
        </Modal>
      )}
    </div>
  );
}
