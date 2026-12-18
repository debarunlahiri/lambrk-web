"use client";

import { useEffect, useRef, useState } from "react";
import { Download, FileDown, Loader2 } from "lucide-react";
import { fetchChatFile, type ChatMessage } from "@/lib/api";

export default function ChatAttachment({ message }: { message: ChatMessage }) {
  const [url, setUrl] = useState("");
  const [visible, setVisible] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const target = useRef<HTMLDivElement>(null);
  const latestUrl = useRef("");
  const controller = useRef<AbortController | null>(null);
  const isImage = ["IMAGE", "GIF"].includes(message.type);
  useEffect(() => {
    if (!isImage || !target.current) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: "150px" },
    );
    observer.observe(target.current);
    return () => observer.disconnect();
  }, [isImage]);
  useEffect(() => {
    if (!visible || !isImage) return;
    const abort = new AbortController();
    fetchChatFile(message.id, abort.signal)
      .then((blob) => {
        if (abort.signal.aborted) return;
        const source = URL.createObjectURL(blob);
        latestUrl.current = source;
        setUrl(source);
      })
      .catch(() => {
        if (!abort.signal.aborted) setError("Image could not load.");
      });
    return () => {
      abort.abort();
      if (latestUrl.current) URL.revokeObjectURL(latestUrl.current);
    };
  }, [visible, isImage, message.id]);
  useEffect(
    () => () => {
      controller.current?.abort();
      if (latestUrl.current) URL.revokeObjectURL(latestUrl.current);
    },
    [],
  );
  const load = async (download = false) => {
    if (busy) return;
    setBusy(true);
    setError("");
    const abort = new AbortController();
    controller.current = abort;
    try {
      let source = url;
      if (!source) {
        const blob = await fetchChatFile(message.id, abort.signal);
        if (abort.signal.aborted) return;
        source = URL.createObjectURL(blob);
        latestUrl.current = source;
        setUrl(source);
      }
      if (download) {
        const link = document.createElement("a");
        link.href = source;
        link.download = message.fileName || "lambrk-attachment";
        document.body.appendChild(link);
        link.click();
        link.remove();
      }
    } catch (failure) {
      if (!abort.signal.aborted)
        setError(
          failure instanceof Error
            ? failure.message
            : "Could not load this file.",
        );
    } finally {
      if (!abort.signal.aborted) setBusy(false);
    }
  };
  return (
    <div ref={target} className="space-y-2">
      {isImage && url && (
        <a href={url} target="_blank" rel="noopener noreferrer">
          <img
            src={url}
            alt={message.fileName || "Shared image"}
            loading="lazy"
            className="max-h-80 w-full rounded-2xl object-contain"
          />
        </a>
      )}
      {message.type === "VIDEO" && url && (
        <video
          src={url}
          controls
          playsInline
          preload="metadata"
          className="max-h-80 w-full rounded-2xl"
        />
      )}
      {message.mimeType?.startsWith("audio/") && url && (
        <audio src={url} controls className="max-w-full" />
      )}
      {(!isImage || !url) && (
        <button
          type="button"
          onClick={() =>
            load(
              !["VIDEO", "IMAGE", "GIF"].includes(message.type) &&
                !message.mimeType?.startsWith("audio/"),
            )
          }
          disabled={busy}
          className="flex items-center gap-2 rounded-xl bg-black/10 p-3 text-left text-xs"
        >
          {busy ? (
            <Loader2 size={18} className="animate-spin" />
          ) : (
            <FileDown size={18} />
          )}
          <span className="break-all">
            {message.fileName || "Load attachment"}
            {message.fileSize
              ? ` · ${(message.fileSize / 1048576).toFixed(1)} MB`
              : ""}
          </span>
        </button>
      )}
      {url && (
        <button
          onClick={() => load(true)}
          className="flex items-center gap-1 text-xs opacity-70"
        >
          <Download size={12} />
          Download
        </button>
      )}
      {error && (
        <p role="alert" className="text-xs text-red-500">
          {error}
        </p>
      )}
    </div>
  );
}
