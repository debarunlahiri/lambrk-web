"use client";

import { useCallback, useEffect, useState, type FormEvent, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bug, Files, Flag, KeyRound, LayoutDashboard, LogOut, Megaphone, Settings, ShieldAlert, Users } from "lucide-react";
import { adminLogin, adminMe, clearAdminToken, getAdminToken, SIGNED_OUT_EVENT } from "@/lib/admin/client";
import { Button, Card, ErrorBar, inputClass, Spinner } from "./ui";

const sections = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard },
  { href: "/admin/moderation", label: "Moderation", icon: ShieldAlert },
  { href: "/admin/reports", label: "Reports", icon: Flag },
  { href: "/admin/users", label: "Users", icon: Users },
  { href: "/admin/crashes", label: "Crashes", icon: Bug },
  { href: "/admin/announcements", label: "Announcements", icon: Megaphone },
  { href: "/admin/files", label: "Files", icon: Files },
  { href: "/admin/api-keys", label: "API keys", icon: KeyRound },
  { href: "/admin/settings", label: "Settings", icon: Settings },
];

/** Signs the admin in, then frames every admin page with the navigation. */
export default function AdminShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [email, setEmail] = useState<string | null>(null);
  const [checking, setChecking] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const signedOut = () => setEmail(null);
    window.addEventListener(SIGNED_OUT_EVENT, signedOut);
    (getAdminToken() ? adminMe() : Promise.resolve(null))
      .then(setEmail)
      .catch((e) => setError(e instanceof Error ? e.message : "Couldn't check your session"))
      .finally(() => setChecking(false));
    return () => window.removeEventListener(SIGNED_OUT_EVENT, signedOut);
  }, []);

  const signOut = useCallback(() => {
    clearAdminToken();
    setEmail(null);
  }, []);

  if (checking) return <Spinner />;
  if (!email) return <SignIn onSignIn={setEmail} initialError={error} />;

  return (
    <div className="flex min-h-dvh flex-col md:flex-row">
      <aside className="border-b border-border bg-card md:sticky md:top-0 md:flex md:h-dvh md:w-60 md:shrink-0 md:flex-col md:border-b-0 md:border-r">
        <div className="flex items-center justify-between gap-2 px-4 py-3 md:py-5">
          <span className="text-lg font-bold">
            Lambrk <span className="text-muted">Admin</span>
          </span>
          <Button className="md:hidden" aria-label="Sign out" onClick={signOut}>
            <LogOut size={16} />
          </Button>
        </div>
        <nav aria-label="Admin sections" className="flex gap-1 overflow-x-auto px-2 pb-2 md:flex-col">
          {sections.map(({ href, label, icon: Icon }) => {
            const active = href === "/admin" ? pathname === href : pathname.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? "page" : undefined}
                className={`flex shrink-0 items-center gap-3 rounded-xl px-3 py-2 text-sm font-semibold ${
                  active ? "bg-foreground text-background" : "text-muted hover:bg-surface hover:text-foreground"
                }`}
              >
                <Icon size={17} />
                {label}
              </Link>
            );
          })}
        </nav>
        <div className="mt-auto hidden flex-col gap-2 border-t border-border p-3 md:flex">
          <p className="truncate text-xs text-muted" title={email}>
            {email}
          </p>
          <Button onClick={signOut}>
            <LogOut size={15} /> Sign out
          </Button>
        </div>
      </aside>
      <main className="min-w-0 flex-1 px-4 py-6 md:px-8">
        <div className="mx-auto flex max-w-screen-2xl flex-col gap-5">{children}</div>
      </main>
    </div>
  );
}

function SignIn({ onSignIn, initialError }: { onSignIn: (email: string) => void; initialError: string }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(initialError);
  const [busy, setBusy] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      onSignIn(await adminLogin(email, password));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Sign in failed");
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="flex min-h-dvh items-center justify-center p-4">
      <Card className="w-full max-w-sm p-6">
        <form onSubmit={submit} className="flex flex-col gap-4">
          <div>
            <h1 className="text-xl font-bold">Lambrk Admin</h1>
            <p className="text-sm text-muted">Sign in to continue.</p>
          </div>
          <label className="flex flex-col gap-1 text-sm font-medium">
            Email
            <input type="email" required autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} className={inputClass} />
          </label>
          <label className="flex flex-col gap-1 text-sm font-medium">
            Password
            <input type="password" required autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} className={inputClass} />
          </label>
          <ErrorBar message={error} />
          <Button type="submit" tone="primary" busy={busy}>
            Sign in
          </Button>
        </form>
      </Card>
    </main>
  );
}
