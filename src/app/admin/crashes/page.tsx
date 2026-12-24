"use client";

import { useCallback, useState } from "react";
import { PersonCell } from "@/components/admin/Avatar";
import { DataTable, type Column, type TableQuery } from "@/components/admin/DataTable";
import { Badge, Button, ErrorBar, PageHeader, Pager, SearchBox } from "@/components/admin/ui";
import Modal from "@/components/Modal";
import { listCrashes, type Crash } from "@/lib/admin/api";
import { formatDate } from "@/lib/admin/format";
import { useLoad, useTable } from "@/lib/admin/hooks";

const columns: Column<Crash>[] = [
  {
    key: "kind",
    label: "Kind",
    filter: {
      type: "choices",
      param: "kind",
      choices: [
        { value: "fatal", label: "Fatal" },
        { value: "handled", label: "Handled" },
      ],
    },
    render: (c) => <Badge tone={c.fatal ? "bad" : "warn"}>{c.fatal ? "Fatal" : "Handled"}</Badge>,
  },
  {
    key: "error",
    label: "Error",
    filter: { type: "text", param: "error" },
    render: (c) => (
      <div className="min-w-64 max-w-md">
        <p className="break-all font-mono font-semibold">{c.type}</p>
        <p className="line-clamp-2 break-words text-muted" title={c.message}>{c.message}</p>
      </div>
    ),
  },
  {
    key: "user",
    label: "User",
    sortable: false,
    filter: { type: "text", param: "user" },
    render: (c) => (c.user ? <PersonCell person={c.user} /> : <span className="text-muted">Signed out</span>),
  },
  {
    key: "device",
    label: "Device",
    filter: { type: "text", param: "device" },
    render: (c) => `${c.manufacturer} ${c.model}`,
  },
  { key: "android", label: "Android", filter: { type: "text", param: "android" }, render: (c) => c.androidVersion },
  {
    key: "version",
    label: "App",
    filter: { type: "text", param: "version" },
    render: (c) => <span className="whitespace-nowrap">{c.appVersion} ({c.buildType})</span>,
  },
  {
    key: "screen",
    label: "Screen",
    filter: { type: "text", param: "screen" },
    render: (c) => c.screen ?? <span className="text-muted">Unknown</span>,
  },
  {
    key: "date",
    label: "When",
    filter: { type: "date", param: "date" },
    render: (c) => <span className="whitespace-nowrap">{formatDate(c.occurredAt)}</span>,
  },
];

const initial: TableQuery = { sort: "date", dir: "desc", filters: {} };

export default function CrashesPage() {
  const { search, onSearch, q, query, change, offset, setOffset, filtered, clear } = useTable(initial);
  const [open, setOpen] = useState<Crash | null>(null);
  const { data, error, loading, reload } = useLoad(useCallback(() => listCrashes(q, query, offset), [q, query, offset]));

  return (
    <>
      <PageHeader title="Crashes" detail={data ? `${data.total.toLocaleString()} ${filtered ? "matching " : ""}reports from the app` : undefined}>
        <Button onClick={reload}>Refresh</Button>
      </PageHeader>
      <div className="flex flex-wrap items-center gap-3">
        <SearchBox value={search} onChange={onSearch} placeholder="Search error, device, screen or version" />
        {filtered && <Button onClick={clear}>Clear all filters</Button>}
      </div>
      <ErrorBar message={error} onRetry={reload} />
      <DataTable
        columns={columns}
        rows={data?.crashes ?? []}
        rowKey={(c) => c.id}
        query={query}
        onQuery={change}
        loading={loading}
        empty="No crashes found."
        actions={(crash) => <Button onClick={() => setOpen(crash)}>Stack trace</Button>}
      />
      <Pager offset={offset} total={data?.total ?? 0} onChange={setOffset} />
      {open && (
        <Modal title={open.type} onClose={() => setOpen(null)}>
          <p className="break-words text-sm">{open.message}</p>
          <p className="mt-2 text-xs text-muted">
            Thread: {open.thread} · network: {open.network}
          </p>
          <pre className="mt-3 max-h-[55dvh] overflow-auto rounded-xl bg-surface p-3 text-xs">{open.stackTrace}</pre>
        </Modal>
      )}
    </>
  );
}
