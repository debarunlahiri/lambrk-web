"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Bell, CheckCheck, RefreshCw, Trash2 } from "lucide-react";
import { useActivity } from "@/contexts/WebSocketContext";
import {
  deleteAllNotifications,
  deleteNotification,
  listNotifications,
  listUnreadNotifications,
  markAllNotificationsRead,
  markNotificationRead,
  type NotificationResponse,
} from "@/lib/api";
import LoadMore from "@/components/LoadMore";
import Modal from "@/components/Modal";

export default function NotificationsPage() {
  const [filter, setFilter] = useState("all");
  const [revision, setRevision] = useState(0);
  return (
    <div className="space-y-5 py-6">
      <header className="flex items-center justify-between">
        <h1 className="flex items-center gap-3 text-2xl font-black">
          <Bell className="text-accent" />
          Notifications
        </h1>
        <button
          onClick={() => setRevision((value) => value + 1)}
          aria-label="Refresh notifications"
          className="rounded-full p-2 hover:bg-surface"
        >
          <RefreshCw size={20} />
        </button>
      </header>
      <div
        className="flex gap-2"
        role="tablist"
        aria-label="Notification filter"
      >
        {["all", "unread"].map((key) => (
          <button
            key={key}
            role="tab"
            aria-selected={filter === key}
            onClick={() => setFilter(key)}
            className={`rounded-full px-5 py-2 text-sm font-semibold ${filter === key ? "bg-accent text-white" : "bg-card text-muted"}`}
          >
            {key === "all" ? "All" : "Unread"}
          </button>
        ))}
      </div>
      <NotificationList
        key={`${filter}-${revision}`}
        unread={filter === "unread"}
      />
    </div>
  );
}

function NotificationList({ unread }: { unread: boolean }) {
  const { refreshUnreadCount } = useActivity();
  const [items, setItems] = useState<NotificationResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [hasMore, setHasMore] = useState(true);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const page = useRef(0);
  const fetching = useRef(false);
  const mounted = useRef(true);
  const load = useCallback(async () => {
    if (fetching.current) return;
    fetching.current = true;
    setLoading(true);
    setError("");
    try {
      const result = await (
        unread ? listUnreadNotifications : listNotifications
      )(page.current, 25);
      if (!mounted.current) return;
      setItems((rows) => {
        const ids = new Set(rows.map((row) => row.id));
        return [...rows, ...result.content.filter((row) => !ids.has(row.id))];
      });
      setHasMore(!result.last);
      page.current += 1;
    } catch (failure) {
      if (mounted.current)
        setError(
          failure instanceof Error
            ? failure.message
            : "Could not load notifications.",
        );
    } finally {
      fetching.current = false;
      if (mounted.current) setLoading(false);
    }
  }, [unread]);
  useEffect(() => {
    mounted.current = true;
    void load();
    return () => {
      mounted.current = false;
    };
  }, [load]);
  const read = async (id: string) => {
    if (busy) return;
    setBusy(id);
    try {
      await markNotificationRead(id);
      setItems((rows) =>
        unread
          ? rows.filter((row) => row.id !== id)
          : rows.map((row) => (row.id === id ? { ...row, isRead: true } : row)),
      );
      await refreshUnreadCount();
    } catch (failure) {
      setError(
        failure instanceof Error
          ? failure.message
          : "Could not mark this notification read.",
      );
    } finally {
      setBusy(null);
    }
  };
  const readAll = async () => {
    if (busy) return;
    setBusy("all");
    try {
      await markAllNotificationsRead();
      setItems((rows) =>
        unread ? [] : rows.map((row) => ({ ...row, isRead: true })),
      );
      if (unread) setHasMore(false);
      await refreshUnreadCount();
    } catch (failure) {
      setError(
        failure instanceof Error
          ? failure.message
          : "Could not mark notifications read.",
      );
    } finally {
      setBusy(null);
    }
  };
  const remove = async (id?: string) => {
    if (busy) return;
    setBusy(id || "all");
    try {
      if (id) await deleteNotification(id);
      else await deleteAllNotifications();
      setItems((rows) => (id ? rows.filter((row) => row.id !== id) : []));
      if (!id) setHasMore(false);
      setConfirmDelete(false);
      await refreshUnreadCount();
    } catch (failure) {
      setError(
        failure instanceof Error
          ? failure.message
          : "Could not remove notifications.",
      );
    } finally {
      setBusy(null);
    }
  };
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        <button
          disabled={!!busy}
          onClick={readAll}
          className="secondary-button"
        >
          <CheckCheck size={16} />
          Mark all read
        </button>
        <button
          disabled={!!busy}
          onClick={() => setConfirmDelete(true)}
          className="secondary-button"
        >
          <Trash2 size={16} />
          Clear all
        </button>
      </div>
      {items.map((row) => (
        <article
          key={row.id}
          className={`flex items-start gap-3 rounded-2xl border p-4 ${row.isRead ? "border-border bg-card" : "border-accent/30 bg-accent/5"}`}
        >
          <Bell size={18} className="mt-1 shrink-0 text-accent" />
          <div className="min-w-0 flex-1">
            {row.actionUrl ? (
              <Link
                href={row.actionUrl}
                onClick={() => {
                  if (!row.isRead) void read(row.id);
                }}
                className="text-sm"
              >
                <strong className="block">{row.title}</strong>
                <span className="block break-words text-muted">
                  {row.message}
                </span>
              </Link>
            ) : (
              <p className="text-sm">{row.message}</p>
            )}
            <time
              dateTime={row.createdAt}
              className="mt-2 block text-xs text-muted"
            >
              {new Date(row.createdAt).toLocaleString()}
            </time>
          </div>
          {!row.isRead && (
            <button
              disabled={!!busy}
              onClick={() => read(row.id)}
              aria-label="Mark read"
              className="rounded-full p-2 text-muted hover:bg-surface"
            >
              <CheckCheck size={16} />
            </button>
          )}
          <button
            disabled={!!busy}
            onClick={() => remove(row.id)}
            aria-label="Delete notification"
            className="rounded-full p-2 text-muted hover:bg-surface"
          >
            <Trash2 size={16} />
          </button>
        </article>
      ))}
      {!loading && !error && !items.length && (
        <p className="rounded-2xl bg-card py-12 text-center text-muted">
          You are all caught up.
        </p>
      )}
      <LoadMore
        loading={loading}
        hasMore={hasMore}
        error={error}
        onLoad={load}
      />
      {confirmDelete && (
        <Modal
          title="Clear all notifications?"
          onClose={() => setConfirmDelete(false)}
        >
          <p className="mb-5 text-sm text-muted">
            This removes your notification history.
          </p>
          <button
            disabled={!!busy}
            onClick={() => remove()}
            className="primary-button w-full"
          >
            Clear notifications
          </button>
        </Modal>
      )}
    </div>
  );
}
