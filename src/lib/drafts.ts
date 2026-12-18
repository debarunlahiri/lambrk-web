import type { StoryFilterKey } from "./story-filters";

export type ComposeKind = "post" | "video" | "loopmix" | "story";
export interface Draft {
  id: string;
  userId: string;
  kind: ComposeKind;
  storyFilter?: StoryFilterKey;
  content: string;
  altText: string;
  communityId: string | null;
  files: File[];
  updatedAt: string;
}

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open("lambrk-drafts", 1);
    request.onupgradeneeded = () =>
      request.result.createObjectStore("drafts", { keyPath: "id" });
    request.onsuccess = () => resolve(request.result);
    request.onerror = () =>
      reject(
        new Error(
          "Draft storage is unavailable. Allow browser storage and try again.",
        ),
      );
    request.onblocked = () =>
      reject(new Error("Close other Lambrk tabs and try saving again."));
  });
}

async function transaction<T>(
  mode: IDBTransactionMode,
  action: (store: IDBObjectStore) => IDBRequest<T>,
) {
  const database = await openDatabase();
  return new Promise<T>((resolve, reject) => {
    const tx = database.transaction("drafts", mode);
    const request = action(tx.objectStore("drafts"));
    tx.oncomplete = () => {
      database.close();
      resolve(request.result);
    };
    tx.onerror = tx.onabort = () => {
      database.close();
      reject(
        new Error("Could not save the draft. Browser storage may be full."),
      );
    };
  });
}

export async function listDrafts(userId: string) {
  const rows = await transaction<Draft[]>("readonly", (store) =>
    store.getAll(),
  );
  return rows
    .filter((row) => row.userId === userId)
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}
export async function getDraft(id: string, userId: string) {
  const row = await transaction<Draft | undefined>("readonly", (store) =>
    store.get(id),
  );
  return row?.userId === userId ? row : null;
}
export async function saveDraft(draft: Draft) {
  const existing = await transaction<Draft | undefined>("readonly", (store) =>
    store.get(draft.id),
  );
  if (existing && existing.userId !== draft.userId)
    throw new Error("This draft belongs to another account.");
  await transaction("readwrite", (store) => store.put(draft));
}
export async function deleteDraft(id: string, userId: string) {
  if (await getDraft(id, userId))
    await transaction("readwrite", (store) => store.delete(id));
}
