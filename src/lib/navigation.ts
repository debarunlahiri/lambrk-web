export function safeReturnPath(value: string | null): string {
  if (!value?.startsWith("/")) return "/";
  try {
    const base = "https://lambrk.invalid";
    const url = new URL(value, base);
    if (
      url.origin !== base ||
      /^\/(login|register|recover|setup)(?:\/|$)/.test(url.pathname)
    )
      return "/";
    return `${url.pathname}${url.search}${url.hash}`;
  } catch {
    return "/";
  }
}
