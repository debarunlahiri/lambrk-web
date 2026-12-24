export const APP_PACKAGE = "com.lambrk.android";

const CODE = /^[A-Za-z0-9]{4}-[A-Za-z0-9]{4}$/;
const USERNAME = /^[A-Za-z0-9_]{3,30}$/;

/**
 * The path the app is asked to open for a post or profile page, or null for any other page. Short links are
 * spelled out, because the app can only claim the long forms on Android 11 and older.
 */
export function appPath(pathname: string): string | null {
  if (/^\/(post|user)\/[^/]+\/?$/.test(pathname)) return pathname;
  const handle = pathname.replace(/^\/|\/$/g, "");
  if (CODE.test(handle)) return `/post/${handle}`;
  return USERNAME.test(handle) ? `/user/${handle}` : null;
}

/** An Android link that opens the app, and comes back to [fallback] in the browser when it isn't installed. */
export const appIntent = (path: string, fallback: string) =>
  `intent://lambrk.com${path}#Intent;scheme=https;package=${APP_PACKAGE};S.browser_fallback_url=${encodeURIComponent(fallback)};end`;
