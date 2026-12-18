"use client";

import { Suspense, useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, ArrowRight, CheckCircle2, Loader2 } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { checkUsername } from "@/lib/api";
import GoogleSignInButton from "@/components/GoogleSignInButton";

interface Availability {
  username: string;
  available: boolean;
  message?: string;
  suggestion?: string;
}

function RegisterScreen() {
  const auth = useAuth();
  const router = useRouter();
  const addingAccount = useSearchParams().get("add") === "1";
  const [checkAttempt, setCheckAttempt] = useState(0);
  const [step, setStep] = useState(0);
  const [name, setName] = useState("");
  const [bio, setBio] = useState("");
  const [username, setUsername] = useState("");
  const [availability, setAvailability] = useState<Availability | null>(null);
  const [checking, setChecking] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const validName = /^[A-Za-z0-9_]{3,30}$/.test(username);
  const available =
    availability?.username === username && availability.available;

  useEffect(() => {
    if (auth.isAuthenticated && !addingAccount)
      router.replace(auth.pendingSetup ? "/setup" : "/");
  }, [auth.isAuthenticated, auth.pendingSetup, addingAccount, router]);

  useEffect(() => {
    if (step !== 1 || !validName) return;
    const controller = new AbortController();
    const timer = setTimeout(() => {
      setChecking(true);
      checkUsername(username, controller.signal)
        .then((result) => {
          if (!controller.signal.aborted)
            setAvailability({ ...result, username });
        })
        .catch((failure: unknown) => {
          if (!controller.signal.aborted)
            setError(
              failure instanceof Error
                ? failure.message
                : "Could not check that username.",
            );
        })
        .finally(() => {
          if (!controller.signal.aborted) setChecking(false);
        });
    }, 400);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [username, step, validName, checkAttempt]);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setError("");
    if (step === 0) {
      if (!name.trim()) return;
      if (!username) {
        const suggested = name
          .toLowerCase()
          .trim()
          .replace(/\s+/g, "_")
          .replace(/[^a-z0-9_]/g, "")
          .slice(0, 24);
        setUsername(suggested.length >= 3 ? suggested : `${suggested}user`);
      }
      setStep(1);
      return;
    }
    if (!available || busy) return;
    setBusy(true);
    try {
      await auth.register({
        username,
        displayName: name.trim(),
        bio: bio.trim(),
      });
      router.replace("/setup");
    } catch (failure) {
      setError(
        failure instanceof Error
          ? failure.message
          : "Could not create your account.",
      );
      setAvailability(null);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-[80vh] max-w-sm flex-col justify-center gap-6 py-12">
      <div>
        <p className="mb-2 text-sm text-muted">Step {step + 1} of 2</p>
        <h1 className="text-3xl font-black">
          Join <span className="gradient-text">lambrk</span>
        </h1>
        <p className="mt-2 text-sm text-muted">
          {step === 0
            ? "Tell us a little about yourself. No email needed."
            : "Choose how people will find you."}
        </p>
      </div>
      {error && (
        <p
          role="alert"
          className="rounded-2xl bg-red-500/10 p-4 text-sm text-red-500"
        >
          {error}
        </p>
      )}
      {step === 1 && error && (
        <button
          type="button"
          onClick={() => {
            setError("");
            setCheckAttempt((value) => value + 1);
          }}
          className="text-left text-sm text-accent"
        >
          Check username again
        </button>
      )}
      <form onSubmit={submit} className="flex flex-col gap-4">
        {step === 0 ? (
          <>
            <label className="grid gap-2 text-sm font-semibold">
              Your name
              <input
                required
                maxLength={50}
                value={name}
                onChange={(event) => setName(event.target.value)}
                autoComplete="name"
                className="field"
              />
            </label>
            <label className="grid gap-2 text-sm font-semibold">
              Bio <span className="font-normal text-muted">Optional</span>
              <textarea
                maxLength={160}
                rows={3}
                value={bio}
                onChange={(event) => setBio(event.target.value)}
                className="field resize-none"
              />
            </label>
          </>
        ) : (
          <>
            <button
              type="button"
              onClick={() => setStep(0)}
              className="flex items-center gap-2 text-sm text-muted"
            >
              <ArrowLeft size={16} />
              About you
            </button>
            <label className="grid gap-2 text-sm font-semibold">
              Username
              <input
                required
                minLength={3}
                maxLength={30}
                pattern="[A-Za-z0-9_]{3,30}"
                autoComplete="username"
                value={username}
                onChange={(event) => {
                  setUsername(event.target.value.trim());
                  setChecking(false);
                  setError("");
                }}
                className="field"
              />
            </label>
            <div aria-live="polite" className="min-h-6 text-sm text-muted">
              {!validName ? (
                "Use 3–30 letters, numbers or underscores."
              ) : checking ? (
                <span className="flex gap-2">
                  <Loader2 size={16} className="animate-spin" />
                  Checking availability
                </span>
              ) : available ? (
                <span className="flex gap-2 text-green-500">
                  <CheckCircle2 size={16} />
                  Username available
                </span>
              ) : availability?.username === username ? (
                availability.message
              ) : (
                "Checking this username…"
              )}
              {availability?.username === username &&
                availability.suggestion &&
                !availability.available && (
                  <button
                    type="button"
                    onClick={() => setUsername(availability.suggestion!)}
                    className="mt-2 block text-accent"
                  >
                    Use @{availability.suggestion}
                  </button>
                )}
            </div>
          </>
        )}
        <button
          disabled={busy || (step === 1 && !available)}
          className="primary-button"
        >
          {busy ? (
            <Loader2 size={18} className="animate-spin" />
          ) : (
            <ArrowRight size={18} />
          )}
          {step === 0 ? "Continue" : "Create account"}
        </button>
      </form>
      <div className="flex items-center gap-3 text-xs text-muted">
        <span className="h-px flex-1 bg-border" />
        or
        <span className="h-px flex-1 bg-border" />
      </div>
      <GoogleSignInButton onError={setError} disabled={busy} />
      <p className="text-center text-sm text-muted">
        Already have an account?{" "}
        <Link
          href={addingAccount ? "/login?add=1" : "/login"}
          className="font-bold text-accent"
        >
          Sign in
        </Link>
      </p>
    </div>
  );
}

export default function RegisterPage() {
  return (
    <Suspense fallback={<Loader2 className="mx-auto my-12 animate-spin" />}>
      <RegisterScreen />
    </Suspense>
  );
}
