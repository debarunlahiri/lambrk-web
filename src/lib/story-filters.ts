/** Same RGB matrices as Android's domain/model/StoryFilter.kt. */
export const STORY_FILTERS = {
  ORIGINAL: { label: "Original", rgb: [1, 0, 0, 0, 1, 0, 0, 0, 1] },
  MONO: {
    label: "Mono",
    rgb: [0.213, 0.715, 0.072, 0.213, 0.715, 0.072, 0.213, 0.715, 0.072],
  },
  SEPIA: {
    label: "Sepia",
    rgb: [0.393, 0.769, 0.189, 0.349, 0.686, 0.168, 0.272, 0.534, 0.131],
  },
  WARM: { label: "Warm", rgb: [1.12, 0, 0, 0, 1.02, 0, 0, 0, 0.86] },
  COOL: { label: "Cool", rgb: [0.88, 0, 0, 0, 1, 0, 0, 0, 1.15] },
  VIVID: {
    label: "Vivid",
    rgb: [1.276, -0.25, -0.026, -0.074, 1.1, -0.026, -0.074, -0.25, 1.324],
  },
} as const;
export type StoryFilterKey = keyof typeof STORY_FILTERS;

export function svgFilterValues(key: StoryFilterKey) {
  const m = STORY_FILTERS[key].rgb;
  return [
    m[0],
    m[1],
    m[2],
    0,
    0,
    m[3],
    m[4],
    m[5],
    0,
    0,
    m[6],
    m[7],
    m[8],
    0,
    0,
    0,
    0,
    0,
    1,
    0,
  ].join(" ");
}

export async function filterStoryImage(
  file: File,
  key: StoryFilterKey,
  signal?: AbortSignal,
) {
  if (key === "ORIGINAL") return file;
  const bitmap = await createImageBitmap(file);
  try {
    if (signal?.aborted)
      throw new DOMException("Upload cancelled", "AbortError");
    const scale = Math.min(1080 / bitmap.width, 1920 / bitmap.height, 1);
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    const context = canvas.getContext("2d", { willReadFrequently: true });
    if (!context)
      throw new Error("Photo filters are not supported in this browser.");
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const pixels = context.getImageData(0, 0, canvas.width, canvas.height);
    const data = pixels.data;
    const m = STORY_FILTERS[key].rgb;
    for (let i = 0; i < data.length; i += 4) {
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];
      data[i] = r * m[0] + g * m[1] + b * m[2];
      data[i + 1] = r * m[3] + g * m[4] + b * m[5];
      data[i + 2] = r * m[6] + g * m[7] + b * m[8];
    }
    context.putImageData(pixels, 0, 0);
    const blob = await new Promise<Blob>((resolve, reject) =>
      canvas.toBlob(
        (result) =>
          result
            ? resolve(result)
            : reject(new Error("Could not export this photo.")),
        "image/jpeg",
        0.88,
      ),
    );
    if (signal?.aborted)
      throw new DOMException("Upload cancelled", "AbortError");
    return new File([blob], "story.jpg", { type: "image/jpeg" });
  } finally {
    bitmap.close();
  }
}
