"use client";

/* eslint-disable @next/next/no-img-element -- uploads come from the API's own address */
import { useCallback, useRef, useState } from "react";
import { Download, ExternalLink, File as FileIcon, Lock, Trash2, Upload } from "lucide-react";
import { DataTable, type Column, type TableQuery } from "@/components/admin/DataTable";
import { Badge, Button, Confirm, ErrorBar, PageHeader, Pager, SearchBox } from "@/components/admin/ui";
import { deleteFile, downloadFile, listFiles, uploadFile, type ServerFile } from "@/lib/admin/api";
import { mediaUrl } from "@/lib/admin/client";
import { formatDate, formatSize } from "@/lib/admin/format";
import { useAction, useLoad, useTable } from "@/lib/admin/hooks";

const folders = {
  media: { label: "User media", tone: "neutral" },
  chat: { label: "Chat attachment", tone: "warn" },
  admin: { label: "Admin upload", tone: "good" },
} as const;

const columns: Column<ServerFile>[] = [
  {
    key: "name",
    label: "Name",
    filter: { type: "text", param: "name" },
    render: (f) => (
      <div className="flex min-w-72 max-w-md items-center gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-surface text-muted">
          {f.url && f.mimeType.startsWith("image/") ? (
            <img src={mediaUrl(f.url)} alt="" loading="lazy" className="h-full w-full object-cover" />
          ) : f.folder === "chat" ? (
            <Lock size={16} />
          ) : (
            <FileIcon size={16} />
          )}
        </span>
        <div className="min-w-0 break-all">
          <p className="font-semibold">{f.name}</p>
          {f.description && <p className="text-muted">{f.description}</p>}
        </div>
      </div>
    ),
  },
  {
    key: "folder",
    label: "Folder",
    filter: {
      type: "choices",
      param: "folder",
      choices: Object.entries(folders).map(([value, { label }]) => ({ value, label })),
    },
    render: (f) => <Badge tone={folders[f.folder].tone}>{folders[f.folder].label}</Badge>,
  },
  { key: "type", label: "Type", filter: { type: "text", param: "type" }, render: (f) => f.mimeType },
  {
    key: "size",
    label: "Size",
    align: "right",
    filter: { type: "number", param: "size", unit: "KB" },
    render: (f) => <span className="whitespace-nowrap">{formatSize(f.size)}</span>,
  },
  {
    key: "date",
    label: "Saved",
    filter: { type: "date", param: "date" },
    render: (f) => <span className="whitespace-nowrap">{formatDate(f.modifiedAt)}</span>,
  },
];

const initial: TableQuery = { sort: "date", dir: "desc", filters: {} };

export default function FilesPage() {
  const { search, onSearch, q, query, change, offset, setOffset, filtered, clear } = useTable(initial);
  const [deleting, setDeleting] = useState<ServerFile | null>(null);
  const [dragging, setDragging] = useState(false);
  const picker = useRef<HTMLInputElement>(null);
  const { data, error, loading, reload } = useLoad(useCallback(() => listFiles(q, query, offset), [q, query, offset]));
  const action = useAction(reload);

  const upload = (picked: FileList | null) => {
    const chosen = Array.from(picked ?? []);
    if (!chosen.length || action.busy) return;
    action.run("upload", async () => {
      try {
        for (const file of chosen) await uploadFile(file);
      } finally {
        // Whatever did get through is listed, even if a later one failed.
        reload();
      }
    });
  };

  return (
    <div
      className={`flex flex-col gap-5 rounded-2xl ${dragging ? "outline-2 outline-dashed outline-accent" : ""}`}
      onDragOver={(e) => {
        e.preventDefault();
        setDragging(true);
      }}
      onDragLeave={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setDragging(false);
      }}
      onDrop={(e) => {
        e.preventDefault();
        setDragging(false);
        upload(e.dataTransfer.files);
      }}
    >
      <PageHeader title="Files" detail={data ? `${data.total} files · ${formatSize(data.totalSize)}` : undefined}>
        <Button tone="primary" busy={action.busy === "upload"} onClick={() => picker.current?.click()}>
          <Upload size={15} /> Upload
        </Button>
      </PageHeader>
      <input
        ref={picker}
        type="file"
        multiple
        hidden
        onChange={(e) => {
          upload(e.target.files);
          e.target.value = "";
        }}
      />
      <div className="flex flex-wrap items-center gap-3">
        <SearchBox value={search} onChange={onSearch} placeholder="Search files" />
        {filtered && <Button onClick={clear}>Clear all filters</Button>}
      </div>
      <ErrorBar message={error} onRetry={reload} />
      <ErrorBar message={action.error} />
      <DataTable
        columns={columns}
        rows={data?.files ?? []}
        rowKey={(f) => f.id}
        query={query}
        onQuery={change}
        loading={loading}
        empty={filtered ? "No files match." : "Nothing is stored on the server yet."}
        actions={(file) => (
          <div className="flex justify-end gap-2">
            {file.url && (
              <a
                href={mediaUrl(file.url)}
                target="_blank"
                rel="noreferrer"
                aria-label={`Open ${file.name}`}
                className="inline-flex items-center rounded-xl border border-border bg-card px-3 py-2 hover:bg-surface"
              >
                <ExternalLink size={15} />
              </a>
            )}
            {file.adminFileId && (
              <>
                <Button
                  aria-label={`Download ${file.name}`}
                  busy={action.busy === file.id}
                  onClick={() => action.run(file.id, () => downloadFile(file.adminFileId!, file.name))}
                >
                  <Download size={15} />
                </Button>
                <Button aria-label={`Delete ${file.name}`} onClick={() => setDeleting(file)}>
                  <Trash2 size={15} />
                </Button>
              </>
            )}
            {file.folder === "chat" && <span className="text-xs text-muted">Private</span>}
          </div>
        )}
      />
      <Pager offset={offset} total={data?.total ?? 0} onChange={setOffset} />
      {deleting && (
        <Confirm
          title="Delete this file?"
          confirmLabel="Delete"
          busy={action.busy === deleting.id}
          onClose={() => setDeleting(null)}
          onConfirm={async () => {
            await action.run(deleting.id, () => deleteFile(deleting.adminFileId!));
            setDeleting(null);
          }}
        >
          <p className="break-words">&ldquo;{deleting.name}&rdquo; is deleted for good.</p>
        </Confirm>
      )}
    </div>
  );
}
