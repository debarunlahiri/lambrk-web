"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loader2, KeyRound } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";

export default function RecoverPage() {
  const { recover } = useAuth();
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [token, setToken] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (busy) return;
    if (password !== confirm) {
      setError("Passwords do not match.");
      return;
    }
    if (new TextEncoder().encode(password).length > 72) {
      setError("Choose a shorter password (at most 72 bytes).");
      return;
    }
    setBusy(true);
    setError("");
    try {
      await recover(username, token, password);
      router.replace("/setup");
    } catch (failure) {
      setError(
        failure instanceof Error
          ? failure.message
          : "Could not recover your account.",
      );
    } finally {
      setBusy(false);
    }
  };
  return (
    <form
      onSubmit={submit}
      className="mx-auto flex min-h-[80vh] max-w-sm flex-col justify-center gap-5 py-12"
    >
      <KeyRound size={32} className="text-accent" />
      <h1 className="text-3xl font-black">Recover your account</h1>
      <p className="text-sm text-muted">
        Use the recovery token you saved when joining. You will receive a new
        token after recovery.
      </p>
      <label className="grid gap-2 text-sm">
        Username
        <input
          required
          value={username}
          onChange={(event) => setUsername(event.target.value)}
          autoComplete="username"
          className="field"
        />
      </label>
      <label className="grid gap-2 text-sm">
        Recovery token
        <textarea
          required
          value={token}
          onChange={(event) => setToken(event.target.value)}
          autoComplete="off"
          className="field font-mono"
        />
      </label>
      <label className="grid gap-2 text-sm">
        New password
        <input
          required
          type="password"
          minLength={8}
          maxLength={72}
          autoComplete="new-password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          className="field"
        />
      </label>
      <label className="grid gap-2 text-sm">
        Confirm password
        <input
          required
          type="password"
          autoComplete="new-password"
          value={confirm}
          onChange={(event) => setConfirm(event.target.value)}
          className="field"
        />
      </label>
      {error && (
        <p role="alert" className="text-sm text-red-500">
          {error}
        </p>
      )}
      <button disabled={busy} className="primary-button">
        {busy && <Loader2 size={18} className="animate-spin" />}Recover account
      </button>
      <Link href="/login" className="text-center text-sm text-accent">
        Back to sign in
      </Link>
    </form>
  );
}
