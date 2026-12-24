"use client";

import { useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";
import { appIntent, appPath } from "@/lib/appLink";

const never = () => () => {};
const isAndroid = () => /Android/i.test(navigator.userAgent);

/**
 * On an Android browser, offers the post or profile in the app. A tap is needed: browsers don't let a page
 * launch an app by itself, and links from chat apps often open inside their own browser.
 */
export default function OpenInApp() {
  const pathname = usePathname();
  const android = useSyncExternalStore(never, isAndroid, () => false);
  const path = appPath(pathname);
  if (!android || !path) return null;
  return (
    <div className="flex items-center justify-between gap-3 border-b border-border bg-card px-4 py-3 text-sm">
      <span className="font-semibold">See this in the Lambrk app</span>
      <a
        href={appIntent(path, window.location.href)}
        className="shrink-0 rounded-full bg-foreground px-4 py-2 font-semibold text-background"
      >
        Open app
      </a>
    </div>
  );
}
