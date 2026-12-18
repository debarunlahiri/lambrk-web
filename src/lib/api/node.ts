import {
  API_BASE,
  ApiError,
  fetchJson,
  getToken,
  refreshAccess,
  sessionOwner,
} from "./client";

interface Envelope<T> {
  success: boolean;
  data: T;
  error?: string;
}

export interface CursorResult<T> {
  items: T[];
  nextCursor: string | null;
  hasMore: boolean;
}

export function apiPath(
  path: string,
  params: Record<string, string | number | boolean | undefined> = {},
) {
  const url = new URL(path, `${API_BASE}/`);
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== "")
      url.searchParams.set(key, String(value));
  }
  return url.toString();
}

export async function nodeRequest<T>(
  path: string,
  init?: RequestInit,
): Promise<T> {
  const response = await fetchJson<Envelope<T>>(apiPath(path), init);
  if (!response?.success) {
    throw new ApiError({
      status: 502,
      detail: response?.error || "The server returned an incomplete response.",
    });
  }
  return response.data;
}

export function nodeMutation<T = unknown>(
  path: string,
  body?: unknown,
  method = "POST",
) {
  return nodeRequest<T>(path, {
    method,
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });
}

export function nodeUpload<T>(
  path: string,
  body: FormData,
  signal?: AbortSignal,
  onProgress?: (fraction: number) => void,
) {
  if (onProgress) return progressUpload<T>(path, body, signal, onProgress);
  return nodeRequest<T>(path, { method: "POST", body, signal });
}

export function absoluteMediaUrl(value?: string | null): string | null {
  if (!value) return null;
  try {
    const url = new URL(value, `${API_BASE}/`);
    return ["http:", "https:"].includes(url.protocol) ? url.toString() : null;
  } catch {
    return null;
  }
}

const cursors = new Map<string, Map<number, string>>();

export function resetPagination() {
  cursors.clear();
}

export function pageResult<T>(
  content: T[],
  page = 0,
  size = 20,
  hasMore = false,
) {
  return {
    content,
    number: page,
    size,
    first: page === 0,
    last: !hasMore,
    numberOfElements: content.length,
    empty: content.length === 0,
    // Cursor APIs do not report a total. These describe pages discovered so far.
    totalElements: page * size + content.length,
    totalPages: page + 1 + Number(hasMore),
    hasMore,
  };
}

/** Mirrors Android's CursorPager: page zero resets; later pages use the returned cursor. */
export async function cursorPage<T, R>(
  path: string,
  itemKey: string,
  map: (item: T) => R,
  page = 0,
  size = 20,
) {
  const key = `${sessionOwner() || "guest"}:${path}:${size}`;
  if (page === 0) {
    if (cursors.size > 80) cursors.clear();
    cursors.set(key, new Map());
  }
  const stream = cursors.get(key);
  const cursor = page === 0 ? undefined : stream?.get(page);
  if (page > 0 && !cursor) return pageResult<R>([], page, size);
  const result = await nodeRequest<Record<string, unknown>>(
    apiPath(path, { cursor, limit: size }),
  );
  if (!result || typeof result !== "object")
    throw new ApiError({
      status: 502,
      detail: "The server returned an invalid list.",
    });
  const rows = result[itemKey];
  if (!Array.isArray(rows))
    throw new ApiError({
      status: 502,
      detail: "The server returned an invalid list.",
    });
  const next = typeof result.nextCursor === "string" ? result.nextCursor : null;
  const hasMore = result.hasMore === true && next !== null;
  if (hasMore) stream?.set(page + 1, next);
  return pageResult((rows as T[]).map(map), page, size, hasMore);
}

async function progressUpload<T>(
  path: string,
  body: FormData,
  signal: AbortSignal | undefined,
  onProgress: (fraction: number) => void,
): Promise<T> {
  const owner = sessionOwner();
  const send = () =>
    new Promise<T>((resolve, reject) => {
      if (signal?.aborted) {
        reject(new DOMException("Upload cancelled", "AbortError"));
        return;
      }
      const xhr = new XMLHttpRequest();
      const abort = () => xhr.abort();
      const cleanup = () => signal?.removeEventListener("abort", abort);
      xhr.open("POST", apiPath(path));
      xhr.timeout = 600000;
      const token = getToken();
      if (token) xhr.setRequestHeader("Authorization", `Bearer ${token}`);
      xhr.upload.onprogress = (event) => {
        if (event.lengthComputable) onProgress(event.loaded / event.total);
      };
      xhr.onload = () => {
        cleanup();
        let result: Envelope<T>;
        try {
          result = JSON.parse(xhr.responseText);
        } catch {
          reject(
            new ApiError({
              status: xhr.status,
              detail:
                "The upload response was incomplete. Check your profile before retrying.",
            }),
          );
          return;
        }
        if (xhr.status >= 200 && xhr.status < 300 && result.success)
          resolve(result.data);
        else reject(new ApiError({ status: xhr.status, error: result.error }));
      };
      xhr.onerror = () => {
        cleanup();
        reject(
          new ApiError({
            status: 0,
            detail:
              "The upload connection was interrupted. Your draft is saved.",
          }),
        );
      };
      xhr.ontimeout = () => {
        cleanup();
        reject(
          new ApiError({
            status: 408,
            detail: "The upload timed out. Check your profile before retrying.",
          }),
        );
      };
      xhr.onabort = () => {
        cleanup();
        reject(new DOMException("Upload cancelled", "AbortError"));
      };
      signal?.addEventListener("abort", abort, { once: true });
      xhr.send(body);
    });
  try {
    return await send();
  } catch (error) {
    if (!(error instanceof ApiError) || error.status !== 401 || signal?.aborted)
      throw error;
    if (
      owner !== sessionOwner() ||
      !(await refreshAccess()) ||
      owner !== sessionOwner()
    )
      throw error;
    return send();
  }
}
