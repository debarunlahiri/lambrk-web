"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import {
  KeyRound,
  Loader2,
  LogOut,
  Monitor,
  Moon,
  Sun,
  UsersRound,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import GenderSetting from "@/components/GenderSetting";
import SafetySettings from "@/components/SafetySettings";
import { changePassword, regenerateRecoveryToken } from "@/lib/api";
import Modal from "@/components/Modal";
import BackButton from "@/components/BackButton";

export default function SettingsPage() {
  const { user, logout } = useAuth();
  const router = useRouter();
  const [theme, setTheme] = useState("system");
  const [current, setCurrent] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [dialog, setDialog] = useState<"logout" | "recovery" | null>(null);
  const [recoveryToken, setRecoveryToken] = useState<string | null>(null);
  const [tokenSaved, setTokenSaved] = useState(false);
  useEffect(() => {
    queueMicrotask(() =>
      setTheme(localStorage.getItem("lambrk_theme") || "system"),
    );
  }, []);
  const updateTheme = (value: string) => {
    localStorage.setItem("lambrk_theme", value);
    window.dispatchEvent(new Event("lambrk:theme"));
    setTheme(value);
  };
  const savePassword = async (event: FormEvent) => {
    event.preventDefault();
    if (busy) return;
    setError("");
    setMessage("");
    if (password !== confirm) {
      setError("Passwords do not match.");
      return;
    }
    if (new TextEncoder().encode(password).length > 72) {
      setError("Choose a password with at most 72 bytes.");
      return;
    }
    setBusy(true);
    try {
      await changePassword(current, password);
      setMessage("Password changed.");
      setCurrent("");
      setPassword("");
      setConfirm("");
    } catch (failure) {
      setError(
        failure instanceof Error
          ? failure.message
          : "Could not change your password.",
      );
    } finally {
      setBusy(false);
    }
  };
  const regenerate = async () => {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      const data = await regenerateRecoveryToken();
      setRecoveryToken(data.recoveryToken);
      setDialog(null);
      setTokenSaved(false);
    } catch (failure) {
      setError(
        failure instanceof Error
          ? failure.message
          : "Could not create a recovery token.",
      );
      setDialog(null);
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="mx-auto flex max-w-lg flex-col gap-6 py-6">
      <header className="flex items-center gap-3">
        <BackButton />
        <h1 className="text-2xl font-black">Settings</h1>
      </header>
      <section className="space-y-4 rounded-3xl border border-border bg-card p-5">
        <h2 className="font-bold">Your account</h2>
        <p className="text-sm text-muted">@{user?.username}</p>
        <Link href="/settings/edit-profile" className="secondary-button">
          Edit profile
        </Link>
        <Link href="/accounts" className="secondary-button ml-2">
          <UsersRound size={18} />
          Accounts
        </Link>
      </section>
      <section className="space-y-4 rounded-3xl border border-border bg-card p-5">
        <h2 className="font-bold">Appearance</h2>
        <div className="flex gap-2" role="radiogroup" aria-label="Theme">
          {[
            { value: "system", label: "System", icon: Monitor },
            { value: "light", label: "Light", icon: Sun },
            { value: "dark", label: "Dark", icon: Moon },
          ].map(({ value, label, icon: Icon }) => (
            <button
              key={value}
              role="radio"
              aria-checked={theme === value}
              onClick={() => updateTheme(value)}
              className={`flex flex-1 flex-col items-center gap-2 rounded-2xl border p-3 text-sm ${theme === value ? "border-accent text-accent" : "border-border text-muted"}`}
            >
              <Icon size={20} />
              {label}
            </button>
          ))}
        </div>
      </section>
      <form
        onSubmit={savePassword}
        className="space-y-4 rounded-3xl border border-border bg-card p-5"
      >
        <h2 className="font-bold">Change password</h2>
        <p className="text-xs text-muted">
          Google accounts sign in with Google. Password changes require your
          current Lambrk password.
        </p>
        <label className="grid gap-2 text-sm">
          Current password
          <input
            required
            type="password"
            autoComplete="current-password"
            value={current}
            onChange={(event) => setCurrent(event.target.value)}
            className="field"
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
          Confirm new password
          <input
            required
            type="password"
            autoComplete="new-password"
            value={confirm}
            onChange={(event) => setConfirm(event.target.value)}
            className="field"
          />
        </label>
        <button disabled={busy} className="primary-button">
          {busy && <Loader2 size={18} className="animate-spin" />}Change
          password
        </button>
      </form>
      <section className="space-y-3 rounded-3xl border border-border bg-card p-5">
        <h2 className="font-bold">Recovery token</h2>
        <p className="text-sm text-muted">
          Create a replacement if you lost your saved token. Your old token will
          stop working.
        </p>
        <button
          onClick={() => setDialog("recovery")}
          className="secondary-button"
        >
          <KeyRound size={18} />
          Create a new token
        </button>
      </section>
      {error && (
        <p role="alert" className="text-sm text-red-500">
          {error}
        </p>
      )}
      {message && (
        <p role="status" className="text-sm text-green-500">
          {message}
        </p>
      )}
      <button
        onClick={() => setDialog("logout")}
        className="secondary-button self-start"
      >
        <LogOut size={18} />
        Sign out
      </button>
      {dialog === "logout" && (
        <Modal title="Sign out?" onClose={() => setDialog(null)}>
          <p className="mb-5 text-sm text-muted">
            A login you chose to save will remain available in Accounts.
          </p>
          <button
            className="primary-button w-full"
            onClick={() => {
              logout();
              router.replace("/");
            }}
          >
            Sign out
          </button>
        </Modal>
      )}
      {dialog === "recovery" && (
        <Modal
          title="Replace your recovery token?"
          onClose={() => setDialog(null)}
        >
          <p className="mb-5 text-sm text-muted">
            Your old token will stop working immediately. Save the new one
            before closing.
          </p>
          <button
            onClick={regenerate}
            disabled={busy}
            className="primary-button w-full"
          >
            {busy && <Loader2 size={18} className="animate-spin" />}Create
            replacement
          </button>
        </Modal>
      )}
      {recoveryToken && (
        <Modal
          title="Save your new recovery token"
          onClose={() => {
            if (tokenSaved) setRecoveryToken(null);
          }}
        >
          <p className="mb-4 text-sm text-muted">
            This token is shown once. Keep it private.
          </p>
          <textarea
            readOnly
            value={recoveryToken}
            rows={3}
            aria-label="New recovery token"
            className="field break-all font-mono"
          />
          <label className="my-5 flex items-center gap-3 text-sm">
            <input
              type="checkbox"
              checked={tokenSaved}
              onChange={(event) => setTokenSaved(event.target.checked)}
            />
            I have saved this token.
          </label>
          <button
            disabled={!tokenSaved}
            onClick={() => setRecoveryToken(null)}
            className="primary-button w-full"
          >
            Done
          </button>
        </Modal>
      )}
      <GenderSetting />
      <SafetySettings />
    </div>
  );
}
