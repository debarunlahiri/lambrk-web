"use client";

import type { ButtonHTMLAttributes, ReactNode, SelectHTMLAttributes } from "react";
import { AlertTriangle, ChevronDown, ChevronLeft, ChevronRight, Loader2, Search } from "lucide-react";
import Modal from "@/components/Modal";
import { PAGE_SIZE } from "@/lib/admin/api";

export const inputClass =
  "w-full rounded-xl border border-border bg-card px-3 py-2 text-sm outline-none placeholder:text-muted/70 focus:border-accent focus:ring-2 focus:ring-accent/30";

/** A dropdown with its arrow set in from the edge, where the browser's own sits against it. */
export function Select({ className = "", children, ...props }: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <span className="relative block">
      <select {...props} className={`${inputClass} cursor-pointer appearance-none pr-10 ${className}`}>
        {children}
      </select>
      <ChevronDown size={16} aria-hidden className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-muted" />
    </span>
  );
}

const tones = {
  primary: "bg-foreground text-background hover:opacity-85",
  secondary: "border border-border bg-card hover:bg-surface",
  danger: "bg-red-600 text-white hover:bg-red-700",
};

export function Button({
  tone = "secondary",
  busy = false,
  className = "",
  children,
  disabled,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { tone?: keyof typeof tones; busy?: boolean }) {
  return (
    <button
      type="button"
      {...props}
      disabled={disabled || busy}
      className={`inline-flex items-center justify-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold transition focus-visible:outline-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-50 ${tones[tone]} ${className}`}
    >
      {busy && <Loader2 size={15} className="animate-spin" />}
      {children}
    </button>
  );
}

export function PageHeader({ title, detail, children }: { title: string; detail?: string; children?: ReactNode }) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
        {detail && <p className="text-sm text-muted">{detail}</p>}
      </div>
      {children && <div className="flex flex-wrap gap-2">{children}</div>}
    </header>
  );
}

export const Card = ({ className = "", children }: { className?: string; children: ReactNode }) => (
  <div className={`rounded-2xl border border-border bg-card ${className}`}>{children}</div>
);

const badgeTones = {
  neutral: "bg-surface text-muted",
  good: "bg-green-500/15 text-green-700 dark:text-green-400",
  warn: "bg-amber-500/15 text-amber-700 dark:text-amber-400",
  bad: "bg-red-500/15 text-red-600 dark:text-red-400",
};

export const Badge = ({ tone = "neutral", children }: { tone?: keyof typeof badgeTones; children: ReactNode }) => (
  <span className={`inline-block rounded-full px-2 py-0.5 text-xs font-semibold ${badgeTones[tone]}`}>{children}</span>
);

export function Tabs<T extends string>({
  options,
  value,
  onChange,
}: {
  options: { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <div className="flex w-fit max-w-full gap-1 overflow-x-auto rounded-xl bg-surface p-1">
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          aria-pressed={value === option.value}
          onClick={() => onChange(option.value)}
          className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-sm font-semibold ${
            value === option.value ? "bg-card shadow-sm" : "text-muted hover:text-foreground"
          }`}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}

export function SearchBox({
  value,
  onChange,
  placeholder,
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
}) {
  return (
    <label className="relative block w-full max-w-sm">
      <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
      <input
        type="search"
        aria-label={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className={`${inputClass} pl-9`}
      />
    </label>
  );
}

export const ErrorBar = ({ message, onRetry }: { message: string; onRetry?: () => void }) =>
  message ? (
    <div role="alert" className="flex items-center gap-3 rounded-xl bg-red-500/10 px-4 py-3 text-sm text-red-600">
      <AlertTriangle size={16} className="shrink-0" />
      <span className="flex-1">{message}</span>
      {onRetry && <Button onClick={onRetry}>Retry</Button>}
    </div>
  ) : null;

export const Spinner = () => (
  <div className="flex justify-center py-16 text-muted">
    <Loader2 className="animate-spin" aria-label="Loading" />
  </div>
);

export function Pager({ offset, total, onChange }: { offset: number; total: number; onChange: (offset: number) => void }) {
  if (total <= PAGE_SIZE && !offset) return null;
  return (
    <nav aria-label="Pages" className="flex items-center justify-between gap-3 text-sm text-muted">
      <span>
        {Math.min(offset + 1, total)}–{Math.min(offset + PAGE_SIZE, total)} of {total}
      </span>
      <span className="flex gap-2">
        <Button aria-label="Previous page" disabled={!offset} onClick={() => onChange(Math.max(0, offset - PAGE_SIZE))}>
          <ChevronLeft size={16} />
        </Button>
        <Button aria-label="Next page" disabled={offset + PAGE_SIZE >= total} onClick={() => onChange(offset + PAGE_SIZE)}>
          <ChevronRight size={16} />
        </Button>
      </span>
    </nav>
  );
}

export function Confirm({
  title,
  confirmLabel,
  busy,
  disabled,
  onConfirm,
  onClose,
  children,
}: {
  title: string;
  confirmLabel: string;
  busy: boolean;
  disabled?: boolean;
  onConfirm: () => void;
  onClose: () => void;
  children: ReactNode;
}) {
  return (
    <Modal title={title} onClose={onClose}>
      <div className="flex flex-col gap-4 text-sm">
        {children}
        <div className="flex justify-end gap-2">
          <Button onClick={onClose}>Cancel</Button>
          <Button tone="danger" busy={busy} disabled={disabled} onClick={onConfirm}>
            {confirmLabel}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
