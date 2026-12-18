"use client";

import { Suspense, useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowRight, Loader2 } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import GoogleSignInButton from "@/components/GoogleSignInButton";
import { safeReturnPath } from "@/lib/navigation";

function LoginForm() {
  const auth = useAuth();
  const router = useRouter();
  const params = useSearchParams();
  const addingAccount = params.get("add") === "1";
  const destination = safeReturnPath(params.get("next"));
  const [username, setUsername] = useState(params.get("username") || "");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (auth.isAuthenticated && !addingAccount)
      router.replace(auth.pendingSetup ? "/setup" : destination);
  }, [
    auth.isAuthenticated,
    auth.pendingSetup,
    addingAccount,
    destination,
    router,
  ]);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      await auth.login(username, password);
      router.replace(destination);
    } catch (failure) {
      setError(
        failure instanceof Error ? failure.message : "Could not sign in.",
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-[80vh] max-w-sm flex-col justify-center gap-6 py-12">
      <div>
        <h1 className="text-3xl font-black">
          {addingAccount ? "Add an account" : "Welcome back"}
        </h1>
        <p className="mt-2 text-sm text-muted">
          Sign in to your Lambrk account.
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
      <GoogleSignInButton
        onError={setError}
        disabled={busy}
        returnTo={destination}
      />
      <div className="flex items-center gap-3 text-xs text-muted">
        <span className="h-px flex-1 bg-border" />
        or use your username
        <span className="h-px flex-1 bg-border" />
      </div>
      <form onSubmit={submit} className="flex flex-col gap-4">
        <label className="grid gap-2 text-sm font-semibold">
          Username
          <input
            required
            autoComplete="username"
            value={username}
            onChange={(event) => setUsername(event.target.value)}
            className="field"
          />
        </label>
        <label className="grid gap-2 text-sm font-semibold">
          Password
          <input
            required
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            className="field"
          />
        </label>
        <Link href="/recover" className="text-sm text-accent">
          Forgot your password?
        </Link>
        <button disabled={busy} className="primary-button">
          {busy ? (
            <Loader2 size={18} className="animate-spin" />
          ) : (
            <ArrowRight size={18} />
          )}
          Sign in
        </button>
      </form>
      {auth.savedAccounts.length > 0 && (
        <Link href="/accounts" className="secondary-button">
          Choose a saved account
        </Link>
      )}
      <p className="text-center text-sm text-muted">
        New here?{" "}
        <Link
          href={addingAccount ? "/register?add=1" : "/register"}
          className="font-bold text-accent"
        >
          Create an account
        </Link>
      </p>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<Loader2 className="mx-auto my-12 animate-spin" />}>
      <LoginForm />
    </Suspense>
  );
}
