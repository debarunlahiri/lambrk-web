"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Download, FileText, Loader2, LogOut, Search, Trash2, Upload, AlertTriangle } from "lucide-react";
import {
  AdminAuthError,
  adminDeleteFile,
  adminDownloadFile,
  adminListFiles,
  adminLogin,
  adminMe,
  adminUploadFile,
  clearAdminToken,
  getAdminToken,
  type AdminFile,
} from "@/lib/adminApi";

function formatSize(bytes: number): string {
  if (bytes >= 1e9) return `${(bytes / 1e9).toFixed(1)} GB`;
  if (bytes >= 1e6) return `${(bytes / 1e6).toFixed(1)} MB`;
  if (bytes >= 1e3) return `${(bytes / 1e3).toFixed(0)} KB`;
  return `${bytes} B`;
}

export default function AdminPage() {
  const [email, setEmail] = useState<string | null>(null);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    (getAdminToken() ? adminMe() : Promise.resolve(null))
      .then(setEmail)
      .catch(() => clearAdminToken())
      .finally(() => setChecking(false));
  }, []);

  if (checking) {
    return (
      <div className="flex justify-center py-24 text-muted">
        <Loader2 className="animate-spin" />
      </div>
    );
  }

  if (!email) return <LoginForm onLogin={setEmail} />;
  return (
    <Dashboard
      email={email}
      onLogout={() => {
        clearAdminToken();
        setEmail(null);
      }}
    />
  );
}

function LoginForm({ onLogin }: { onLogin: (email: string) => void }) {
  const [emailInput, setEmailInput] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      onLogin(await adminLogin(emailInput, password));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={submit} className="mx-auto mt-16 flex w-full max-w-sm flex-col gap-4 rounded-3xl bg-card p-6 shadow-sm ring-1 ring-border">
      <h1 className="text-xl font-bold">Admin sign in</h1>
      <input
        type="email"
        required
        autoComplete="username"
        value={emailInput}
        onChange={(e) => setEmailInput(e.target.value)}
        placeholder="Email"
        className="rounded-2xl bg-surface px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-accent/40"
      />
      <input
        type="password"
        required
        autoComplete="current-password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        placeholder="Password"
        className="rounded-2xl bg-surface px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-accent/40"
      />
      {error && <p className="text-sm text-red-500">{error}</p>}
      <button
        disabled={loading}
        className="flex items-center justify-center gap-2 rounded-full bg-foreground px-4 py-2.5 text-sm font-bold text-background transition-all hover:opacity-80 disabled:opacity-50"
      >
        {loading && <Loader2 size={16} className="animate-spin" />}
        Sign in
      </button>
    </form>
  );
}

function Dashboard({ email, onLogout }: { email: string; onLogout: () => void }) {
  const [files, setFiles] = useState<AdminFile[]>([]);
  const [total, setTotal] = useState(0);
  const [totalSize, setTotalSize] = useState(0);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  const handleErr = useCallback(
    (err: unknown) => {
      if (err instanceof AdminAuthError) onLogout();
      else setError(err instanceof Error ? err.message : "Something went wrong");
    },
    [onLogout],
  );

  const load = useCallback(
    async (q: string) => {
      try {
        const data = await adminListFiles(q);
        setFiles(data.files);
        setTotal(data.total);
        setTotalSize(data.totalSize);
        setError("");
      } catch (err) {
        handleErr(err);
      } finally {
        setLoading(false);
      }
    },
    [handleErr],
  );

  useEffect(() => {
    const t = setTimeout(() => load(query.trim()), 250);
    return () => clearTimeout(t);
  }, [query, load]);

  const onUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const picked = Array.from(e.target.files || []);
    if (!picked.length) return;
    setUploading(true);
    setError("");
    try {
      for (const f of picked) await adminUploadFile(f);
      await load(query.trim());
    } catch (err) {
      handleErr(err);
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  const onDownload = async (f: AdminFile) => {
    setBusyId(f.id);
    try {
      await adminDownloadFile(f);
    } catch (err) {
      handleErr(err);
    } finally {
      setBusyId(null);
    }
  };

  const onDelete = async (f: AdminFile) => {
    if (!confirm(`Delete "${f.originalName}"? This cannot be undone.`)) return;
    setBusyId(f.id);
    try {
      await adminDeleteFile(f.id);
      await load(query.trim());
    } catch (err) {
      handleErr(err);
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="flex flex-col gap-6 pb-8">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-bold">Admin files</h1>
          <p className="text-xs text-muted">
            {email} · {total} files · {formatSize(totalSize)}
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => inputRef.current?.click()}
            disabled={uploading}
            className="flex items-center gap-2 rounded-full bg-foreground px-4 py-2.5 text-sm font-bold text-background transition-all hover:opacity-80 disabled:opacity-50"
          >
            {uploading ? <Loader2 size={16} className="animate-spin" /> : <Upload size={16} />}
            Upload
          </button>
          <button
            onClick={onLogout}
            title="Sign out"
            className="flex items-center gap-2 rounded-full bg-surface px-4 py-2.5 text-sm font-medium hover:bg-border"
          >
            <LogOut size={16} />
          </button>
        </div>
      </div>

      <input ref={inputRef} type="file" multiple className="hidden" onChange={onUpload} />

      <div className="flex max-w-sm items-center gap-2 rounded-2xl bg-card px-3 py-2 shadow-sm ring-1 ring-border">
        <Search size={16} className="text-muted" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search files..."
          className="flex-1 bg-transparent text-sm outline-none placeholder:text-muted/60"
        />
      </div>

      {error && (
        <div className="flex items-center gap-2 rounded-2xl bg-red-500/10 px-4 py-3 text-sm text-red-500">
          <AlertTriangle size={16} /> {error}
        </div>
      )}

      {loading ? (
        <div className="flex justify-center py-12 text-muted">
          <Loader2 className="animate-spin" />
        </div>
      ) : files.length === 0 ? (
        <p className="rounded-3xl bg-card py-12 text-center text-sm text-muted ring-1 ring-border">No files</p>
      ) : (
        <ul className="divide-y divide-border overflow-hidden rounded-3xl bg-card ring-1 ring-border">
          {files.map((f) => (
            <li key={f.id} className="flex items-center gap-3 px-4 py-3">
              <FileText size={20} className="shrink-0 text-muted" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{f.originalName}</p>
                <p className="text-xs text-muted">
                  {formatSize(f.size)} · {f.mimeType} · {new Date(f.uploadedAt).toLocaleString()}
                </p>
              </div>
              <button
                onClick={() => onDownload(f)}
                disabled={busyId === f.id}
                title="Download"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-surface hover:bg-border disabled:opacity-50"
              >
                {busyId === f.id ? <Loader2 size={16} className="animate-spin" /> : <Download size={16} />}
              </button>
              <button
                onClick={() => onDelete(f)}
                disabled={busyId === f.id}
                title="Delete"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-red-500/10 text-red-600 hover:bg-red-500/20 disabled:opacity-50"
              >
                <Trash2 size={16} />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
