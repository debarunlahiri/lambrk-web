export const formatDate = (iso: string) =>
  new Date(iso).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });

export function formatSize(bytes: number): string {
  if (bytes >= 1e9) return `${(bytes / 1e9).toFixed(1)} GB`;
  if (bytes >= 1e6) return `${(bytes / 1e6).toFixed(1)} MB`;
  if (bytes >= 1e3) return `${(bytes / 1e3).toFixed(0)} KB`;
  return `${bytes} B`;
}

export const GENDER_LABELS: Record<string, string> = { WOMAN: "Woman", MAN: "Man", NONBINARY: "Non-binary" };

export const formatLabel = (value: string) => value.replace(/_/g, " ").replace(/^./, (c) => c.toUpperCase());

/** Up to two letters for a person without a picture: the first of their first and last words. */
export function initials(name: string): string {
  const words = name.split(/[\s._-]+/).filter(Boolean);
  const picked = words.length > 1 ? [words[0], words[words.length - 1]] : words;
  // Array.from keeps a letter outside the basic plane whole.
  return picked.map((word) => Array.from(word)[0]).join("").toUpperCase() || "?";
}
