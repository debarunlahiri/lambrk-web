"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  ChevronLeft,
  ChevronRight,
  Eye,
  Loader2,
  Trash2,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import {
  deleteStory,
  getStoryTray,
  getStoryViewers,
  getUserStories,
  viewStory,
  type Story,
  type StoryViewer,
} from "@/lib/api";
import Modal from "@/components/Modal";

export default function StoryPage() {
  const params = useParams<{ userId: string }>();
  return <StoryViewer key={params.userId} userId={params.userId} />;
}

function StoryViewer({ userId }: { userId: string }) {
  const { user } = useAuth();
  const router = useRouter();
  const [stories, setStories] = useState<Story[]>([]);
  const [index, setIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState("");
  const [muted, setMuted] = useState(true);
  const [visible, setVisible] = useState(true);
  const [viewers, setViewers] = useState<StoryViewer[] | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [busy, setBusy] = useState(false);
  const seen = useRef(new Set<string>());
  const story = stories[index];
  const own = user?.id === userId;

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    getUserStories(userId)
      .then((rows) => {
        if (cancelled) return;
        setStories(rows);
        const unseen = rows.findIndex((row) => !row.seen);
        setIndex(unseen < 0 ? 0 : unseen);
      })
      .catch((failure: unknown) => {
        if (!cancelled)
          setError(
            failure instanceof Error
              ? failure.message
              : "Could not load stories.",
          );
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    const visibility = () => setVisible(!document.hidden);
    document.addEventListener("visibilitychange", visibility);
    return () => {
      cancelled = true;
      document.removeEventListener("visibilitychange", visibility);
    };
  }, [userId, user]);

  const advance = useCallback(
    async (direction = 1) => {
      setReady(false);
      const next = index + direction;
      if (next >= 0 && next < stories.length) {
        setIndex(next);
        return;
      }
      if (next < 0) return;
      try {
        const tray = await getStoryTray();
        const position = tray.findIndex((item) => item.user.id === userId);
        const nextUser = position >= 0 ? tray[position + 1] : null;
        router.replace(nextUser ? `/stories/${nextUser.user.id}` : "/");
      } catch {
        router.replace("/");
      }
    },
    [index, stories.length, userId, router],
  );

  useEffect(() => {
    if (
      !ready ||
      !story ||
      !visible ||
      viewers ||
      confirmDelete ||
      busy ||
      story.mediaType === "VIDEO"
    )
      return;
    const timer = setTimeout(() => {
      void advance();
    }, 5000);
    return () => clearTimeout(timer);
  }, [ready, story, visible, viewers, confirmDelete, busy, advance]);

  const loaded = () => {
    setReady(true);
    if (story && !seen.current.has(story.id)) {
      seen.current.add(story.id);
      void viewStory(story.id).catch(() => seen.current.delete(story.id));
    }
  };
  const showViewers = async () => {
    if (!story || busy) return;
    setBusy(true);
    try {
      setViewers(await getStoryViewers(story.id));
    } catch (failure) {
      setError(
        failure instanceof Error ? failure.message : "Could not load viewers.",
      );
    } finally {
      setBusy(false);
    }
  };
  const remove = async () => {
    if (!story || busy) return;
    setBusy(true);
    try {
      await deleteStory(story.id);
      const remaining = stories.filter((item) => item.id !== story.id);
      setStories(remaining);
      setIndex(Math.min(index, Math.max(0, remaining.length - 1)));
      setConfirmDelete(false);
      if (!remaining.length) router.replace("/");
    } catch (failure) {
      setError(
        failure instanceof Error
          ? failure.message
          : "Could not delete this story.",
      );
    } finally {
      setBusy(false);
    }
  };

  if (loading) return <Loader2 className="mx-auto my-16 animate-spin" />;
  if (!story)
    return (
      <div className="py-12 text-center">
        <p>{error || "These stories have expired."}</p>
        <Link href="/" className="mt-5 inline-block text-accent">
          Back home
        </Link>
      </div>
    );
  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black p-3 text-white">
      <div className="relative flex h-full max-h-[900px] w-full max-w-md flex-col overflow-hidden rounded-2xl bg-zinc-950">
        <header className="absolute inset-x-0 top-0 z-20 bg-gradient-to-b from-black/80 to-transparent p-4">
          <div
            className="mb-3 flex gap-1"
            aria-label={`Story ${index + 1} of ${stories.length}`}
          >
            {stories.map((item, position) => (
              <span
                key={item.id}
                className={`h-1 flex-1 rounded-full ${position <= index ? "bg-white" : "bg-white/30"}`}
              />
            ))}
          </div>
          <div className="flex items-center gap-3">
            <Link
              href={`/user/${encodeURIComponent(story.user?.username || "")}`}
              className="min-w-0 flex-1 truncate font-semibold"
            >
              @{story.user?.username}
            </Link>
            <span className="text-xs text-white/60">
              {new Date(story.createdAt).toLocaleTimeString([], {
                hour: "2-digit",
                minute: "2-digit",
              })}
            </span>
            <button
              onClick={() => router.replace("/")}
              aria-label="Close stories"
              className="p-2"
            >
              <X size={22} />
            </button>
          </div>
        </header>
        {story.mediaType === "VIDEO" ? (
          <video
            key={story.id}
            src={story.mediaUrl}
            autoPlay
            playsInline
            muted={muted}
            onLoadedData={loaded}
            onEnded={() => {
              if (!viewers && !confirmDelete && !busy) void advance();
            }}
            onError={() =>
              setError("This story could not play. Try the next one.")
            }
            ref={(video) => {
              if (video && (viewers || confirmDelete || busy || !visible))
                video.pause();
              else if (video && ready) void video.play().catch(() => {});
            }}
            className="h-full w-full object-contain"
          />
        ) : (
          <img
            key={story.id}
            src={story.mediaUrl}
            alt={story.caption || "Story"}
            onLoad={loaded}
            onError={() =>
              setError("This story could not load. Try the next one.")
            }
            className="h-full w-full object-contain"
          />
        )}
        <button
          onClick={() => advance(-1)}
          disabled={index === 0}
          aria-label="Previous story"
          className="absolute left-2 top-1/2 rounded-full bg-black/40 p-2 disabled:opacity-20"
        >
          <ChevronLeft size={24} />
        </button>
        <button
          onClick={() => advance(1)}
          aria-label="Next story"
          className="absolute right-2 top-1/2 rounded-full bg-black/40 p-2"
        >
          <ChevronRight size={24} />
        </button>
        <footer className="absolute inset-x-0 bottom-0 space-y-3 bg-gradient-to-t from-black/90 to-transparent p-5">
          {story.caption && (
            <p className="whitespace-pre-wrap text-sm">{story.caption}</p>
          )}
          {error && (
            <p role="alert" className="text-sm text-red-300">
              {error}
            </p>
          )}
          <div className="flex items-center gap-3">
            {own && (
              <>
                <button
                  onClick={showViewers}
                  className="flex items-center gap-2 text-sm"
                >
                  <Eye size={18} />
                  {story.viewCount || 0} views
                </button>
                <button
                  onClick={() => setConfirmDelete(true)}
                  aria-label="Delete story"
                  className="p-2"
                >
                  <Trash2 size={18} />
                </button>
              </>
            )}
            {story.mediaType === "VIDEO" && (
              <button
                onClick={() => setMuted((value) => !value)}
                aria-label={muted ? "Unmute story" : "Mute story"}
                className="ml-auto p-2"
              >
                {muted ? <VolumeX size={20} /> : <Volume2 size={20} />}
              </button>
            )}
          </div>
        </footer>
      </div>
      {viewers && (
        <Modal title="Story viewers" onClose={() => setViewers(null)}>
          {viewers.length ? (
            viewers.map((viewer) => (
              <Link
                key={viewer.id}
                href={`/user/${encodeURIComponent(viewer.username)}`}
                className="block rounded-xl p-3 hover:bg-surface"
              >
                <strong>{viewer.displayName || viewer.username}</strong>
                <p className="text-xs text-muted">
                  @{viewer.username} ·{" "}
                  {new Date(viewer.viewedAt).toLocaleString()}
                </p>
              </Link>
            ))
          ) : (
            <p className="text-sm text-muted">No views yet.</p>
          )}
        </Modal>
      )}
      {confirmDelete && (
        <Modal
          title="Delete this story?"
          onClose={() => setConfirmDelete(false)}
        >
          <p className="mb-5 text-sm text-muted">
            It will be removed for everyone.
          </p>
          <button
            onClick={remove}
            disabled={busy}
            className="primary-button w-full"
          >
            Delete story
          </button>
        </Modal>
      )}
    </div>
  );
}
