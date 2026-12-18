/** Reads a local video and captures its first frame without uploading or playing it. */
export function prepareVideo(
  file: File,
  signal?: AbortSignal,
): Promise<{
  width: number;
  height: number;
  durationMs: number;
  cover: Blob | null;
}> {
  return new Promise((resolve, reject) => {
    const video = document.createElement("video");
    const url = URL.createObjectURL(file);
    const cleanup = () => {
      clearTimeout(timer);
      signal?.removeEventListener("abort", abort);
      video.removeAttribute("src");
      video.load();
      URL.revokeObjectURL(url);
    };
    const fail = (message: string) => {
      cleanup();
      reject(new Error(message));
    };
    const abort = () => {
      cleanup();
      reject(new DOMException("Upload cancelled", "AbortError"));
    };
    const timer = setTimeout(
      () => fail("Could not read this video. Try an MP4 or WebM file."),
      15000,
    );
    video.preload = "auto";
    video.muted = true;
    video.playsInline = true;
    video.onerror = () =>
      fail(
        "This video cannot be read by your browser. Try an MP4 or WebM file.",
      );
    video.onloadeddata = () => {
      const width = video.videoWidth;
      const height = video.videoHeight;
      const durationMs = Math.round(video.duration * 1000);
      if (!width || !height || !Number.isFinite(durationMs))
        return fail("Could not read this video.");
      const canvas = document.createElement("canvas");
      const scale = Math.min(720 / width, 720 / height, 1);
      canvas.width = Math.max(1, Math.round(width * scale));
      canvas.height = Math.max(1, Math.round(height * scale));
      const context = canvas.getContext("2d");
      if (!context)
        return fail("Video previews are not available in this browser.");
      context.drawImage(video, 0, 0, canvas.width, canvas.height);
      canvas.toBlob(
        (cover) => {
          cleanup();
          if (signal?.aborted)
            reject(new DOMException("Upload cancelled", "AbortError"));
          else resolve({ width, height, durationMs, cover });
        },
        "image/jpeg",
        0.85,
      );
    };
    if (signal?.aborted) return abort();
    signal?.addEventListener("abort", abort, { once: true });
    video.src = url;
  });
}
