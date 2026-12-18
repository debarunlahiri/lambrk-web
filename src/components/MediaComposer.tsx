"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Camera,
  Video,
  ChevronDown,
  ImagePlus,
  Loader2,
  Save,
  Send,
  Trash2,
  X,
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/contexts/ToastContext";
import {
  createStory,
  listCommunities,
  publishMediaPost,
  type Community,
} from "@/lib/api";
import {
  deleteDraft,
  getDraft,
  saveDraft,
  type ComposeKind,
  type Draft,
} from "@/lib/drafts";
import BackButton from "./BackButton";
import {
  STORY_FILTERS,
  filterStoryImage,
  svgFilterValues,
  type StoryFilterKey,
} from "@/lib/story-filters";

function Preview({
  file,
  filter = "ORIGINAL",
}: {
  file: File;
  filter?: StoryFilterKey;
}) {
  const [url, setUrl] = useState("");
  useEffect(() => {
    const source = URL.createObjectURL(file);
    let active = true;
    queueMicrotask(() => {
      if (active) setUrl(source);
    });
    return () => {
      active = false;
      URL.revokeObjectURL(source);
    };
  }, [file]);
  if (!url)
    return (
      <div className="aspect-video animate-pulse rounded-2xl bg-surface" />
    );
  return file.type.startsWith("video/") ? (
    <video
      src={url}
      controls
      playsInline
      preload="metadata"
      className="max-h-72 w-full rounded-2xl bg-black"
    />
  ) : (
    <img
      src={url}
      style={
        filter === "ORIGINAL"
          ? undefined
          : { filter: `url(#story-filter-${filter})` }
      }
      alt={file.name}
      className="max-h-72 w-full rounded-2xl object-contain"
    />
  );
}

export default function MediaComposer({
  initialKind = "post",
  draftId,
  initialCommunityId,
}: {
  initialKind?: ComposeKind;
  draftId?: string;
  initialCommunityId?: string;
}) {
  const { user, isLoading } = useAuth();
  const userId = user?.id;
  const { show } = useToast();
  const router = useRouter();
  const [kind, setKind] = useState<ComposeKind>(initialKind);
  const [content, setContent] = useState("");
  const [altText, setAltText] = useState("");
  const [files, setFiles] = useState<File[]>([]);
  const [storyFilter, setStoryFilter] = useState<StoryFilterKey>("ORIGINAL");
  const [communityId, setCommunityId] = useState<string | null>(
    initialCommunityId || null,
  );
  const [communities, setCommunities] = useState<Community[]>([]);
  const [busy, setBusy] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [loadingDraft, setLoadingDraft] = useState(!!draftId);
  const [error, setError] = useState("");
  const identity = useRef<string | null>(draftId || null);
  const controller = useRef<AbortController | null>(null);
  const isStory = kind === "story";

  useEffect(() => () => controller.current?.abort(), []);
  useEffect(() => {
    if (!userId) return;
    let cancelled = false;
    listCommunities(0, 100)
      .then((page) => {
        if (!cancelled) setCommunities(page.content);
      })
      .catch((failure: unknown) => {
        if (!cancelled)
          setError(
            failure instanceof Error
              ? failure.message
              : "Could not load communities.",
          );
      });
    if (draftId) {
      getDraft(draftId, userId)
        .then((draft) => {
          if (cancelled) return;
          if (!draft) {
            identity.current = null;
            setError("This draft was not found for your account.");
            return;
          }
          identity.current = draft.id;
          setKind(draft.kind);
          setStoryFilter(
            draft.storyFilter && draft.storyFilter in STORY_FILTERS
              ? draft.storyFilter
              : "ORIGINAL",
          );
          setContent(draft.content);
          setAltText(draft.altText);
          setCommunityId(draft.communityId);
          setFiles(draft.files);
        })
        .catch((failure: unknown) => {
          if (!cancelled)
            setError(
              failure instanceof Error
                ? failure.message
                : "Could not open this draft.",
            );
        })
        .finally(() => {
          if (!cancelled) setLoadingDraft(false);
        });
    }
    return () => {
      cancelled = true;
    };
  }, [draftId, userId]);

  const snapshot = (): Draft => {
    if (!user) throw new Error("Sign in to save a draft.");
    if (!identity.current) identity.current = crypto.randomUUID();
    return {
      id: identity.current,
      userId: user.id,
      kind,
      storyFilter,
      content,
      altText,
      communityId,
      files,
      updatedAt: new Date().toISOString(),
    };
  };
  const save = async () => {
    setBusy(true);
    setError("");
    try {
      await saveDraft(snapshot());
      show("Draft saved on this browser", "success");
    } catch (failure) {
      setError(
        failure instanceof Error
          ? failure.message
          : "Could not save your draft.",
      );
    } finally {
      setBusy(false);
    }
  };
  const publish = async () => {
    if (!user || busy || !files.length) return;
    const accountId = user.id;
    setUploadProgress(null);
    setBusy(true);
    setError("");
    const abort = new AbortController();
    controller.current = abort;
    try {
      const draft = snapshot();
      await saveDraft(draft);
      let destination: string;
      if (isStory) {
        if (files.length !== 1)
          throw new Error("Choose one photo or video for a story.");
        const file =
          files[0].type.startsWith("image/") && files[0].type !== "image/gif"
            ? await filterStoryImage(files[0], storyFilter, abort.signal)
            : files[0];
        await createStory(file, content, abort.signal, setUploadProgress);
        destination = "/";
      } else {
        if (kind === "video" && !files[0].type.startsWith("video/"))
          throw new Error("Choose a video as the first file.");
        const post = await publishMediaPost({
          content,
          altText,
          files,
          communityId,
          loopMix: kind === "loopmix",
          signal: abort.signal,
          onProgress: setUploadProgress,
        });
        destination = kind === "loopmix" ? "/loopmix" : `/post/${post.id}`;
      }
      await deleteDraft(draft.id, accountId).catch(() =>
        show("Published. Remove the saved draft from Drafts.", "success"),
      );
      show(isStory ? "Story shared" : "Post published", "success");
      router.push(destination);
    } catch (failure) {
      const cancelled =
        failure instanceof DOMException && failure.name === "AbortError";
      setError(
        cancelled
          ? "Upload stopped. Your draft is saved; check your profile before retrying."
          : failure instanceof Error
            ? failure.message
            : "Could not publish. Your draft is saved.",
      );
    } finally {
      controller.current = null;
      setBusy(false);
    }
  };

  if (isLoading || loadingDraft)
    return <Loader2 className="mx-auto my-12 animate-spin" />;
  if (!user)
    return (
      <div className="py-12 text-center">
        <Link href="/login" className="primary-button">
          Sign in to create
        </Link>
      </div>
    );

  return (
    <div className="flex flex-col gap-5 py-6">
      <header className="flex items-center gap-3">
        <BackButton />
        <h1 className="flex-1 text-2xl font-black">
          Create{" "}
          {isStory ? "a story" : kind === "loopmix" ? "a LoopMix" : "a post"}
        </h1>
        <Link href="/drafts" className="text-sm text-accent">
          Drafts
        </Link>
      </header>
      <svg width="0" height="0" aria-hidden="true" className="absolute">
        <defs>
          {(Object.keys(STORY_FILTERS) as StoryFilterKey[]).map((key) => (
            <filter
              key={key}
              id={`story-filter-${key}`}
              colorInterpolationFilters="sRGB"
            >
              <feColorMatrix type="matrix" values={svgFilterValues(key)} />
            </filter>
          ))}
        </defs>
      </svg>
      <fieldset
        disabled={busy}
        className="flex min-w-0 flex-col gap-5 disabled:opacity-70"
      >
        <label className="grid gap-2 text-sm font-semibold">
          Share as
          <span className="relative">
            <select
              value={kind}
              onChange={(event) => {
                setKind(event.target.value as ComposeKind);
                setFiles([]);
              }}
              className="field appearance-none pr-12"
            >
              <option value="post">Post · photos, GIFs and videos</option>
              <option value="video">Video</option>
              <option value="loopmix">LoopMix · one video</option>
              <option value="story">Story · disappears after 24 hours</option>
            </select>
            <ChevronDown
              size={18}
              className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-muted"
            />
          </span>
        </label>
        <label className="grid gap-2 text-sm font-semibold">
          Caption
          <textarea
            maxLength={isStory ? 200 : 500}
            rows={4}
            value={content}
            onChange={(event) => setContent(event.target.value)}
            placeholder="Tell your story…"
            className="field resize-y"
          />
          <span className="text-right text-xs font-normal text-muted">
            {content.length}/{isStory ? 200 : 500}
          </span>
        </label>
        {!isStory && (
          <label className="grid gap-2 text-sm font-semibold">
            Describe your media
            <textarea
              required
              maxLength={500}
              rows={2}
              value={altText}
              onChange={(event) => setAltText(event.target.value)}
              placeholder="A description for people using screen readers"
              className="field"
            />
          </label>
        )}
        <label className="secondary-button cursor-pointer">
          <ImagePlus size={18} />
          Choose{" "}
          {isStory
            ? "a photo or video"
            : kind === "loopmix" || kind === "video"
              ? "a video"
              : "photos, GIFs or videos"}
          <input
            type="file"
            className="sr-only"
            accept={
              kind === "loopmix" || kind === "video"
                ? "video/mp4,video/quicktime,video/webm"
                : "image/jpeg,image/png,image/webp,image/gif,video/mp4,video/quicktime,video/webm"
            }
            multiple={kind === "post"}
            onChange={(event) => {
              const selected = Array.from(event.target.files || []);
              const combined =
                kind === "post" ? [...files, ...selected] : selected;
              if (combined.length > 10) {
                setError("Choose up to 10 files.");
                return;
              }
              setFiles(combined);
              setError("");
              event.target.value = "";
            }}
          />
        </label>
        <p className="text-xs text-muted">
          {isStory
            ? "Up to 10 active stories. Photos and videos under 60 MB; videos up to 30 seconds."
            : "Up to 10 files. Each file under 100 MB, combined upload under 200 MB."}
        </p>
        {isStory && (
          <div className="flex flex-wrap gap-3">
            <label className="secondary-button cursor-pointer">
              <Camera size={18} />
              Take photo
              <input
                type="file"
                accept="image/*"
                capture="environment"
                className="sr-only"
                onChange={(event) => {
                  const file = event.target.files?.[0];
                  if (file) setFiles([file]);
                  event.target.value = "";
                }}
              />
            </label>
            <label className="secondary-button cursor-pointer">
              <Video size={18} />
              Record video
              <input
                type="file"
                accept="video/*"
                capture="environment"
                className="sr-only"
                onChange={(event) => {
                  const file = event.target.files?.[0];
                  if (file) setFiles([file]);
                  event.target.value = "";
                }}
              />
            </label>
          </div>
        )}
        {isStory &&
          files[0]?.type.startsWith("image/") &&
          files[0].type !== "image/gif" && (
            <div
              className="flex gap-2 overflow-x-auto pb-2"
              role="radiogroup"
              aria-label="Story photo filter"
            >
              {(Object.keys(STORY_FILTERS) as StoryFilterKey[]).map((key) => (
                <button
                  key={key}
                  type="button"
                  role="radio"
                  aria-checked={storyFilter === key}
                  onClick={() => setStoryFilter(key)}
                  className={`shrink-0 rounded-full border px-4 py-2 text-sm ${storyFilter === key ? "border-accent text-accent" : "border-border text-muted"}`}
                >
                  {STORY_FILTERS[key].label}
                </button>
              ))}
            </div>
          )}
        <div className="grid gap-4 sm:grid-cols-2">
          {files.map((file, index) => (
            <div
              key={`${file.name}-${file.lastModified}-${index}`}
              className="relative rounded-2xl bg-card p-2 ring-1 ring-border"
            >
              <Preview
                file={file}
                filter={
                  isStory &&
                  file.type.startsWith("image/") &&
                  file.type !== "image/gif"
                    ? storyFilter
                    : "ORIGINAL"
                }
              />
              <button
                type="button"
                onClick={() =>
                  setFiles((current) =>
                    current.filter((_, position) => position !== index),
                  )
                }
                aria-label={`Remove ${file.name}`}
                className="absolute right-3 top-3 rounded-full bg-black/70 p-2 text-white"
              >
                <Trash2 size={16} />
              </button>
              <p className="truncate p-2 text-xs text-muted">{file.name}</p>
            </div>
          ))}
        </div>
        {!isStory && (
          <label className="grid gap-2 text-sm font-semibold">
            Community <span className="font-normal text-muted">Optional</span>
            <span className="relative">
              <select
                value={communityId || ""}
                onChange={(event) => setCommunityId(event.target.value || null)}
                className="field appearance-none pr-12"
              >
                <option value="">No community</option>
                {communities.map((group) => (
                  <option key={group.id} value={group.id}>
                    r/{group.name}
                  </option>
                ))}
              </select>
              <ChevronDown
                size={18}
                className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-muted"
              />
            </span>
          </label>
        )}
      </fieldset>
      {error && (
        <p
          role="alert"
          className="rounded-2xl bg-red-500/10 p-4 text-sm text-red-500"
        >
          {error}
        </p>
      )}
      {busy && uploadProgress !== null && (
        <div
          className="space-y-2"
          role="progressbar"
          aria-label="Upload progress"
          aria-valuenow={Math.round(uploadProgress * 100)}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <div className="h-2 overflow-hidden rounded-full bg-surface">
            <div
              className="h-full bg-accent transition-[width]"
              style={{ width: `${Math.round(uploadProgress * 100)}%` }}
            />
          </div>
          <p className="text-xs text-muted">
            {uploadProgress >= 1
              ? "Finishing your post…"
              : `Uploading ${Math.round(uploadProgress * 100)}%`}
          </p>
        </div>
      )}
      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          onClick={save}
          disabled={busy || (!content && !files.length)}
          className="secondary-button"
        >
          <Save size={18} />
          Save draft
        </button>
        <button
          type="button"
          onClick={publish}
          disabled={busy || !files.length || (!isStory && !altText.trim())}
          className="primary-button"
        >
          {busy ? (
            <Loader2 size={18} className="animate-spin" />
          ) : (
            <Send size={18} />
          )}
          {busy ? "Publishing…" : "Publish"}
        </button>
        {busy && (
          <button
            type="button"
            onClick={() => controller.current?.abort()}
            className="secondary-button"
          >
            <X size={18} />
            Stop upload
          </button>
        )}
      </div>
      <p className="text-xs text-muted">
        Drafts are saved on this browser for this account. Keep this page open
        while publishing.
      </p>
    </div>
  );
}
