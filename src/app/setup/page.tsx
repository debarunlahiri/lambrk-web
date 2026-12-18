"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Download, KeyRound, Loader2 } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";

export default function SetupPage() {
  const { pendingSetup, finishSetup, isLoading } = useAuth();
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  if (isLoading) return <Loader2 className="mx-auto my-12 animate-spin" />;
  if (!pendingSetup)
    return (
      <div className="py-12 text-center">
        <p>Your account is ready.</p>
        <Link href="/" className="mt-4 inline-block text-accent">
          Continue to Lambrk
        </Link>
      </div>
    );

  const download = () => {
    const text = [
      "Lambrk account",
      `Username: ${pendingSetup.username}`,
      pendingSetup.generatedPassword
        ? `Generated password: ${pendingSetup.generatedPassword}`
        : "",
      pendingSetup.recoveryToken
        ? `Recovery token: ${pendingSetup.recoveryToken}`
        : "",
      "Keep these details private.",
    ]
      .filter(Boolean)
      .join("\n\n");
    const url = URL.createObjectURL(
      new Blob([text], { type: "text/plain;charset=utf-8" }),
    );
    const link = document.createElement("a");
    link.href = url;
    link.download = "lambrk-account.txt";
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!saved || busy) return;
    if (
      password &&
      (password.length < 8 || new TextEncoder().encode(password).length > 72)
    ) {
      setError(
        "Use at least 8 characters and at most 72 bytes for your password.",
      );
      return;
    }
    if (password !== confirm) {
      setError("Passwords do not match.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      await finishSetup(password || undefined);
      router.replace("/");
    } catch (failure) {
      setError(
        failure instanceof Error ? failure.message : "Could not finish setup.",
      );
    } finally {
      setBusy(false);
    }
  };
  return (
    <form
      onSubmit={submit}
      className="mx-auto flex max-w-md flex-col gap-5 py-10"
    >
      <KeyRound size={32} className="text-accent" />
      <h1 className="text-3xl font-black">Your account is ready</h1>
      <p className="text-sm text-muted">
        Save these details before continuing. Your recovery token is shown once
        and replaces email recovery.
      </p>
      <p className="font-semibold">@{pendingSetup.username}</p>
      {pendingSetup.recoveryTokenQR && (
        <img
          src={pendingSetup.recoveryTokenQR}
          alt="Account recovery QR code"
          className="h-44 w-44 self-center rounded-2xl bg-white p-3"
        />
      )}
      {pendingSetup.generatedPassword && (
        <label className="grid gap-2 text-sm">
          Generated password
          <input
            readOnly
            value={pendingSetup.generatedPassword}
            className="field font-mono"
          />
        </label>
      )}
      {pendingSetup.recoveryToken && (
        <label className="grid gap-2 text-sm">
          Recovery token
          <textarea
            readOnly
            value={pendingSetup.recoveryToken}
            rows={3}
            className="field break-all font-mono"
          />
        </label>
      )}
      <button type="button" onClick={download} className="secondary-button">
        <Download size={18} />
        Download account details
      </button>
      {pendingSetup.generatedPassword && (
        <>
          <label className="grid gap-2 text-sm">
            Choose a password{" "}
            <span className="text-muted">
              Optional; replaces the generated password
            </span>
            <input
              type="password"
              minLength={8}
              maxLength={72}
              autoComplete="new-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="field"
            />
          </label>
          {password && (
            <label className="grid gap-2 text-sm">
              Confirm password
              <input
                type="password"
                required
                autoComplete="new-password"
                value={confirm}
                onChange={(event) => setConfirm(event.target.value)}
                className="field"
              />
            </label>
          )}
        </>
      )}
      <label className="flex items-start gap-3 text-sm">
        <input
          type="checkbox"
          checked={saved}
          onChange={(event) => setSaved(event.target.checked)}
          className="mt-1 accent-accent"
        />
        I have saved my account details and recovery token.
      </label>
      {error && (
        <p role="alert" className="text-sm text-red-500">
          {error}
        </p>
      )}
      <button disabled={!saved || busy} className="primary-button">
        {busy && <Loader2 size={18} className="animate-spin" />}Save and
        continue
      </button>
    </form>
  );
}
