import { adminGet, adminPost, adminRequest } from "./client";

export const PAGE_SIZE = 25;

/** A table's sorting and column filters, and what is in its search box. */
export interface ListQuery {
  sort: string;
  dir: string;
  filters: Record<string, string>;
}

const params = (table: ListQuery, offset: number, q = "") => ({
  ...table.filters,
  q,
  sort: table.sort,
  dir: table.dir,
  limit: PAGE_SIZE,
  offset,
});

export interface Overview {
  users: { total: number; newThisWeek: number; banned: number; activeToday: number };
  content: { posts: number; comments: number };
  queue: { flags: number; postReports: number; chatReports: number; safetyReports: number };
  crashesToday: number;
  signups: { date: string; count: number }[];
}

export interface AccountRef {
  id: string;
  username: string;
  displayName?: string | null;
  avatarUrl?: string | null;
}

export interface AdminUser extends AccountRef {
  displayName: string | null;
  email: string | null;
  emailVerified: boolean;
  avatarUrl: string | null;
  karma: number;
  createdAt: string;
  lastSeenAt: string | null;
  isBanned: boolean;
  banReason: string | null;
  gender: string | null;
  posts: number;
  comments: number;
}

export interface Flag {
  id: string;
  targetType: string;
  targetId: string;
  author: (AccountRef & { displayName: string | null }) | null;
  categories: string[];
  severity: "low" | "medium" | "high";
  reason: string;
  source: string;
  excerpt: string | null;
  mediaUrl: string | null;
  status: "open" | "dismissed" | "removed";
  createdAt: string;
}

export type ReportKind = "posts" | "chats" | "safety";

export interface Report {
  id: string;
  status: string;
  createdAt: string;
  reporter: AccountRef | null;
  /** Chat and safety reports. */
  reported?: AccountRef | null;
  reason?: string;
  description?: string | null;
  /** Child safety reports. */
  attachments?: { id: string; originalName: string; mimeType: string; size: number }[];
  /** Post reports. */
  post?: {
    id: string;
    caption: string | null;
    imageUrl: string | null;
    thumbnailUrl: string | null;
    isDeleted: boolean;
    user: AccountRef;
  };
  /** Safety reports. */
  targetType?: string;
  details?: string;
  evidence?: string | null;
}

export interface Crash {
  id: string;
  fatal: boolean;
  type: string;
  message: string;
  stackTrace: string;
  thread: string;
  screen: string | null;
  manufacturer: string;
  model: string;
  androidVersion: string;
  appVersion: string;
  buildType: string;
  network: string;
  occurredAt: string;
  user: AccountRef | null;
}

/** One file stored on the server. */
export interface ServerFile {
  id: string;
  folder: "media" | "chat" | "admin";
  name: string;
  mimeType: string;
  size: number;
  modifiedAt: string;
  description: string | null;
  /** Public media only. */
  url: string | null;
  /** Admin uploads only: what download and delete take. */
  adminFileId: string | null;
}

export const getOverview = () => adminGet<Overview>("/overview");

export const listUsers = (q: string, table: ListQuery, offset: number) =>
  adminGet<{ users: AdminUser[]; total: number }>("/users", params(table, offset, q));

export const setBan = (id: string, banned: boolean, reason: string) =>
  adminPost<AdminUser>(`/users/${id}/ban`, { banned, reason });

export const listFlags = (table: ListQuery, offset: number) =>
  adminGet<{ flags: Flag[]; total: number; open: number }>("/moderation", params(table, offset));

export const resolveFlag = (id: string, action: "dismiss" | "remove" | "reopen") =>
  adminPost(`/moderation/${id}`, { action });

export const listReports = (kind: ReportKind, table: ListQuery, offset: number) =>
  adminGet<{ reports: Report[]; total: number }>(`/reports/${kind}`, params(table, offset));

export const resolveReport = (kind: ReportKind, id: string, status: string, removePost = false) =>
  adminPost(`/reports/${kind}/${id}`, { status, removePost });

export const listCrashes = (q: string, table: ListQuery, offset: number) =>
  adminGet<{ crashes: Crash[]; total: number }>("/crashes", params(table, offset, q));

export const sendAnnouncement = (input: { type: string; title: string; body: string; announcementId: string }) =>
  adminPost<{ announcementId: string }>("/announcements", input);

export const getSettings = () => adminGet<{ email: string; allowedOrigins: string[] }>("/settings");

export const saveAccount = (input: { currentPassword: string; email: string; newPassword: string }) =>
  adminPost("/settings/account", input);

export const saveOrigins = (allowedOrigins: string[]) =>
  adminPost<{ allowedOrigins: string[] }>("/settings/origins", { allowedOrigins });

export const listFiles = (q: string, table: ListQuery, offset: number) =>
  adminGet<{ files: ServerFile[]; total: number; totalSize: number }>("/files", params(table, offset, q));

export async function uploadFile(file: File): Promise<void> {
  const form = new FormData();
  form.append("file", file);
  await adminRequest("/files", { method: "POST", body: form });
}

export async function deleteFile(id: string): Promise<void> {
  await adminRequest(`/files/${id}`, { method: "DELETE" });
}

export async function downloadFile(id: string, name: string): Promise<void> {
  const blob = await (await adminRequest(`/files/${id}/download`)).blob();
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.click();
  URL.revokeObjectURL(url);
}

export interface UserDetail {
  id: string;
  username: string;
  displayName: string | null;
  bio: string | null;
  location: string | null;
  website: string | null;
  avatarUrl: string | null;
  coverUrl: string | null;
  email: string | null;
  emailVerified: boolean;
  googleSignIn: boolean;
  karma: number;
  createdAt: string;
  updatedAt: string;
  lastSeenAt: string | null;
  isBanned: boolean;
  banReason: string | null;
  age: number | null;
  gender: string | null;
  region: string | null;
  country: string | null;
  privateAccount: boolean;
  chatKey: { device: string | null; osVersion: string | null; appVersion: string | null; updatedAt: string; hasPin: boolean } | null;
  counts: Record<
    | "posts" | "comments" | "followers" | "following" | "stories" | "communitiesCreated" | "communitiesJoined"
    | "messagesSent" | "reportsAbout" | "reportsMade" | "flags" | "crashes" | "sessions" | "pushDevices",
    number
  >;
}

export interface UserActivity {
  posts: {
    id: string;
    title: string | null;
    caption: string | null;
    imageUrl: string | null;
    thumbnailUrl: string | null;
    mediaType: string;
    upvotes: number;
    downvotes: number;
    commentCount: number;
    viewCount: number;
    createdAt: string;
    isDeleted: boolean;
    community: { name: string } | null;
  };
  comments: {
    id: string;
    content: string;
    createdAt: string;
    isDeleted: boolean;
    netScore: number;
    post: { caption: string | null; user: { username: string } };
  };
  reports: { id: string; kind: string; reason: string; status: string; createdAt: string };
  flags: Flag;
  security: {
    id: string;
    type: string;
    device: string | null;
    osVersion: string | null;
    appVersion: string | null;
    ip: string | null;
    createdAt: string;
  };
  crashes: {
    id: string;
    fatal: boolean;
    type: string;
    message: string;
    manufacturer: string;
    model: string;
    appVersion: string;
    createdAt: string;
  };
}

export const getUser = (id: string) => adminGet<UserDetail>(`/users/${id}`);

export const getUserActivity = <K extends keyof UserActivity>(id: string, kind: K, offset: number) =>
  adminGet<{ items: UserActivity[K][]; total: number }>(`/users/${id}/activity/${kind}`, { limit: PAGE_SIZE, offset });

export const signOutUser = (id: string) => adminPost<{ sessions: number }>(`/users/${id}/signout`, {});

export const removeUserContent = (id: string, kind: "posts" | "comments", itemId: string) =>
  adminPost(`/users/${id}/remove/${kind}/${itemId}`, {});

export interface ApiKey {
  id: string;
  name: string;
  prefix: string;
  scopes: string[];
  createdAt: string;
  expiresAt: string | null;
  lastUsedAt: string | null;
  revokedAt: string | null;
}

export interface ApiInfo {
  id: string;
  name: string;
  description: string;
  endpoints: string[];
  external: boolean;
  /** POST means a key can do something, not just read. */
  method: "GET" | "POST";
}

export const getApiKeys = () => adminGet<{ keys: ApiKey[]; apis: ApiInfo[] }>("/api-keys");

export const createApiKey = (input: { name: string; scopes: string[]; expiresInDays: number }) =>
  adminPost<{ id: string; key: string }>("/api-keys", input);

export const revokeApiKey = (id: string) => adminPost(`/api-keys/${id}/revoke`, {});

export const setApiExternal = (id: string, external: boolean) => adminPost(`/apis/${id}`, { external });

export async function downloadEvidence(id: string, name: string): Promise<void> {
  const blob = await (await adminRequest(`/reports/safety/files/${id}`)).blob();
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.click();
  URL.revokeObjectURL(url);
}
