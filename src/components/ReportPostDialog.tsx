"use client";

import { useState, type FormEvent } from "react";
import { Loader2 } from "lucide-react";
import { reportPost } from "@/lib/api";
import { useToast } from "@/contexts/ToastContext";
import Modal from "./Modal";

export default function ReportPostDialog({
  postId,
  onClose,
}: {
  postId: string;
  onClose: () => void;
}) {
  const { show } = useToast();
  const [reason, setReason] = useState("");
  const [childSafety, setChildSafety] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (busy || !reason.trim()) return;
    setBusy(true);
    setError("");
    try {
      await reportPost(postId, `${childSafety ? "Child safety: " : ""}${reason.trim()}`.slice(0, 500));
      show("Report submitted", "success");
      onClose();
    } catch (failure) {
      setError(
        failure instanceof Error
          ? failure.message
          : "Could not submit this report.",
      );
    } finally {
      setBusy(false);
    }
  };
  return (
    <Modal title="Report this post" onClose={onClose}>
      <form onSubmit={submit} className="space-y-4">
        <label className="grid gap-2 text-sm">
          Tell us what is wrong
          <textarea
            required
            maxLength={500}
            rows={4}
            value={reason}
            onChange={(event) => setReason(event.target.value)}
            className="field"
          />
        </label>
        <label className="flex items-center gap-3 text-sm">
          <input type="checkbox" checked={childSafety} onChange={(event) => setChildSafety(event.target.checked)} />
          This is about a child&apos;s safety
        </label>
        {error && (
          <p role="alert" className="text-sm text-red-500">
            {error}
          </p>
        )}
        <button
          disabled={busy || !reason.trim()}
          className="primary-button w-full"
        >
          {busy && <Loader2 size={18} className="animate-spin" />}Submit report
        </button>
      </form>
    </Modal>
  );
}
