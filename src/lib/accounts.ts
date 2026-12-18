import type { AuthResponse } from "./api/types/auth";

export interface SavedAccount {
  user: AuthResponse["user"];
  accessToken: string;
  refreshToken: string | null;
}

const SAVED_KEY = "lambrk_saved_accounts";
const DECLINED_KEY = "lambrk_declined_accounts";

function read<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    return JSON.parse(localStorage.getItem(key) || "null") ?? fallback;
  } catch {
    return fallback;
  }
}

export function getSavedAccounts(): SavedAccount[] {
  const rows = read<unknown>(SAVED_KEY, []);
  if (!Array.isArray(rows)) return [];
  return rows.filter(
    (row): row is SavedAccount =>
      !!row?.user?.id &&
      typeof row.accessToken === "string" &&
      (typeof row.refreshToken === "string" || row.refreshToken === null),
  );
}

export function writeSavedAccounts(accounts: SavedAccount[]) {
  localStorage.setItem(SAVED_KEY, JSON.stringify(accounts));
  window.dispatchEvent(new Event("lambrk:accounts"));
}

export function updateSavedSession(session: AuthResponse) {
  const accounts = getSavedAccounts();
  if (!accounts.some((row) => row.user.id === session.user.id)) return;
  writeSavedAccounts(
    accounts.map((row) =>
      row.user.id === session.user.id
        ? {
            user: session.user,
            accessToken: session.accessToken,
            refreshToken: session.refreshToken,
          }
        : row,
    ),
  );
}

export function hasDeclinedSave(id: string) {
  const ids = read<unknown>(DECLINED_KEY, []);
  return Array.isArray(ids) && ids.includes(id);
}

export function declineSave(id: string) {
  const stored = read<unknown>(DECLINED_KEY, []);
  const ids = Array.isArray(stored)
    ? stored.filter((value): value is string => typeof value === "string")
    : [];
  localStorage.setItem(
    DECLINED_KEY,
    JSON.stringify([...new Set([...ids, id])]),
  );
}
