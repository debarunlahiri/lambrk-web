"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useAuth } from "@/contexts/AuthContext";
import { ApiError, type RegisterRequest } from "@/lib/api";
import { Loader2, AlertCircle, User, Mail, Lock, ArrowRight, Download, KeyRound } from "lucide-react";
import { useRouter } from "next/navigation";

export default function RegisterPage() {
  const { register, isAuthenticated, isLoading } = useAuth();
  const router = useRouter();
  const [recoveryToken, setRecoveryToken] = useState<string | null>(null);
  const [isRegistering, setIsRegistering] = useState(false);

  const handleRegister = async (data: RegisterRequest) => {
    setIsRegistering(true);
    try {
      const result = await register(data);
      setRecoveryToken(result.recoveryToken ?? null);
    } finally {
      setIsRegistering(false);
    }
  };

  useEffect(() => {
    if (isAuthenticated && !isRegistering && !recoveryToken) {
      router.replace("/");
    }
  }, [isAuthenticated, isRegistering, recoveryToken, router]);

  if (recoveryToken) {
    return (
      <RecoveryTokenCard
        token={recoveryToken}
        onContinue={() => router.replace("/")}
      />
    );
  }

  if (isLoading) {
    return (
      <div className="flex min-h-[80vh] flex-col items-center justify-center gap-4 py-12">
        <Loader2 size={32} className="animate-spin text-muted" />
        <p className="text-sm text-muted">Loading...</p>
      </div>
    );
  }

  if (isAuthenticated && !isRegistering) {
    return (
      <div className="flex min-h-[80vh] flex-col items-center justify-center gap-4 py-12">
        <Loader2 size={32} className="animate-spin text-accent" />
        <p className="text-sm text-muted">Redirecting...</p>
      </div>
    );
  }

  return <RegisterForm register={handleRegister} />;
}

function RecoveryTokenCard({
  token,
  onContinue,
}: {
  token: string;
  onContinue: () => void;
}) {
  const [saved, setSaved] = useState(false);

  const downloadToken = () => {
    const blob = new Blob([
      `Lambrk recovery token\n\n${token}\n\nKeep this private. Use it to recover your account.\n`,
    ], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "lambrk-recovery-token.txt";
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  return (
    <div className="flex min-h-[80vh] items-center justify-center py-12">
      <div className="flex w-full max-w-sm flex-col gap-5">
        <KeyRound size={32} className="text-accent" />
        <h1 className="text-2xl font-black">Save your recovery token</h1>
        <p className="text-sm text-muted">
          Your account is ready. This token is shown once. Keep it somewhere safe
          so you can recover your account if you forget your password.
        </p>
        <label htmlFor="recovery-token" className="text-sm font-semibold">
          Recovery token
        </label>
        <textarea
          id="recovery-token"
          readOnly
          value={token}
          rows={3}
          spellCheck={false}
          className="w-full resize-none break-all rounded-2xl bg-card p-4 font-mono text-sm ring-1 ring-border outline-none focus:ring-2 focus:ring-accent"
        />
        <button
          type="button"
          onClick={downloadToken}
          className="flex items-center justify-center gap-2 rounded-full border border-border px-5 py-3 text-sm font-semibold"
        >
          <Download size={16} />
          Download token
        </button>
        <label className="flex items-start gap-3 text-sm">
          <input
            type="checkbox"
            checked={saved}
            onChange={(event) => setSaved(event.target.checked)}
            className="mt-1 accent-accent"
          />
          I have saved my recovery token.
        </label>
        <button
          type="button"
          disabled={!saved}
          onClick={onContinue}
          className="flex items-center justify-center gap-2 rounded-full bg-foreground px-5 py-3 text-sm font-bold text-background disabled:opacity-50"
        >
          Continue
          <ArrowRight size={16} />
        </button>
      </div>
    </div>
  );
}

function RegisterForm({
  register,
}: {
  register: (data: {
    username: string;
    email: string;
    password: string;
    displayName: string;
  }) => Promise<void>;
}) {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setFieldErrors({});
    setLoading(true);
    try {
      await register({ username, email, password, displayName });
    } catch (err: unknown) {
      if (err instanceof ApiError) {
        setError(err.message);
        if (err.fieldErrors) {
          setFieldErrors(err.fieldErrors);
        }
      } else if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("Registration failed. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  const inputClass = (field: string) =>
    `w-full rounded-2xl bg-card py-3.5 pl-11 pr-4 text-sm ring-1 outline-none transition-all placeholder:text-muted/50 focus:ring-2 focus:ring-accent/30 hover:ring-accent/20 ${
      fieldErrors[field] ? "ring-red-500 focus:ring-red-500/30" : "ring-border"
    }`;

  return (
    <div className="flex min-h-[80vh] flex-col items-center justify-center py-12">
      <div className="w-full max-w-sm">
        <div className="mb-8 text-center">
          <h1 className="mb-2 text-3xl font-black tracking-tight">
            Join <span className="gradient-text">lambrk</span>
          </h1>
          <p className="text-sm text-muted">
            Create an account to start sharing
          </p>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          {error && (
            <div className="flex items-start gap-3 rounded-2xl bg-red-500/10 px-4 py-3.5 text-sm text-red-500 animate-in fade-in slide-in-from-top-2">
              <AlertCircle size={16} className="mt-0.5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="flex flex-col gap-2">
            <label className="text-sm font-semibold">Display Name</label>
            <div className="relative">
              <User size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-muted" />
              <input
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                required
                placeholder="John Doe"
                className={inputClass("displayName")}
              />
            </div>
            {fieldErrors.displayName && (
              <p className="text-xs text-red-500">{fieldErrors.displayName}</p>
            )}
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-sm font-semibold">Username</label>
            <div className="relative">
              <Mail size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-muted" />
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
                placeholder="johndoe"
                className={inputClass("username")}
              />
            </div>
            {fieldErrors.username && (
              <p className="text-xs text-red-500">{fieldErrors.username}</p>
            )}
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-sm font-semibold">Email</label>
            <div className="relative">
              <Mail size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-muted" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                placeholder="john@example.com"
                className={inputClass("email")}
              />
            </div>
            {fieldErrors.email && (
              <p className="text-xs text-red-500">{fieldErrors.email}</p>
            )}
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-sm font-semibold">Password</label>
            <div className="relative">
              <Lock size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-muted" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={8}
                maxLength={72}
                autoComplete="new-password"
                placeholder="••••••••"
                className={inputClass("password")}
              />
            </div>
            {fieldErrors.password && (
              <p className="text-xs text-red-500">{fieldErrors.password}</p>
            )}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="mt-2 flex h-13 items-center justify-center gap-2 rounded-full bg-foreground text-sm font-bold text-background transition-all hover:opacity-80 disabled:opacity-50 shadow-lg shadow-foreground/10"
          >
            {loading ? (
              <Loader2 size={18} className="animate-spin" />
            ) : (
              <>
                Create Account
                <ArrowRight size={16} />
              </>
            )}
          </button>

          <p className="text-center text-sm text-muted">
            Already have an account?{" "}
            <Link href="/login" className="font-bold text-accent hover:underline underline-offset-4">
              Sign in
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}
