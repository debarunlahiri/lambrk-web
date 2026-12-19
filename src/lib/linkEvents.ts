import { nodeMutation } from "@/lib/api/node";

/** Keeps a record of a share link being shared or opened. Losing one is not worth telling anyone about. */
export function recordLink(kind: "SHARE" | "OPEN", link: string, channel?: string) {
  void nodeMutation("/api/links/events", { kind, link, channel, source: "web" }).catch(() => {});
}
