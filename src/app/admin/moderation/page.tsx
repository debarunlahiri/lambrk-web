"use client";

import { useCallback, useState } from "react";
import { PersonCell } from "@/components/admin/Avatar";
import { DataTable, type Column, type TableQuery } from "@/components/admin/DataTable";
import { Badge, Button, Confirm, ErrorBar, PageHeader, Pager } from "@/components/admin/ui";
import { listFlags, resolveFlag, type Flag } from "@/lib/admin/api";
import { mediaUrl } from "@/lib/admin/client";
import { formatDate, formatLabel } from "@/lib/admin/format";
import { useAction, useLoad, useTable } from "@/lib/admin/hooks";

const choices = (values: string[]) => values.map((value) => ({ value, label: formatLabel(value) }));
const tone = { high: "bad", medium: "warn", low: "neutral" } as const;

const columns: Column<Flag>[] = [
  {
    key: "severity",
    label: "Severity",
    filter: { type: "choices", param: "severity", choices: choices(["high", "medium", "low"]) },
    render: (f) => <Badge tone={tone[f.severity]}>{formatLabel(f.severity)}</Badge>,
  },
  {
    key: "type",
    label: "Type",
    filter: { type: "choices", param: "type", choices: choices(["post", "comment", "story", "message", "chat_report"]) },
    render: (f) => <span className="whitespace-nowrap">{formatLabel(f.targetType)}</span>,
  },
  {
    key: "categories",
    label: "Categories",
    sortable: false,
    filter: {
      type: "choices",
      param: "categories",
      choices: choices(["hate", "harassment", "nudity", "sexual", "violence", "self_harm", "spam", "scam", "repeated", "other"]),
    },
    render: (f) => (
      <div className="flex max-w-48 flex-wrap gap-1">
        {f.categories.map((c) => (
          <Badge key={c}>{formatLabel(c)}</Badge>
        ))}
      </div>
    ),
  },
  {
    key: "reason",
    label: "Reason and content",
    sortable: false,
    filter: { type: "text", param: "reason" },
    render: (f) => (
      <div className="min-w-64 max-w-md break-words">
        <p className="font-semibold">{f.reason}</p>
        {f.excerpt && <p className="line-clamp-3 whitespace-pre-wrap text-muted" title={f.excerpt}>{f.excerpt}</p>}
      </div>
    ),
  },
  {
    key: "author",
    label: "Author",
    sortable: false,
    filter: { type: "text", param: "author" },
    render: (f) => (f.author ? <PersonCell person={f.author} /> : <span className="text-muted">Unknown</span>),
  },
  { key: "source", label: "Found by", filter: { type: "text", param: "source" }, render: (f) => f.source },
  {
    key: "status",
    label: "Status",
    filter: { type: "choices", param: "status", choices: choices(["open", "dismissed", "removed"]) },
    render: (f) => <Badge tone={f.status === "open" ? "warn" : "neutral"}>{formatLabel(f.status)}</Badge>,
  },
  {
    key: "date",
    label: "Flagged",
    filter: { type: "date", param: "date" },
    render: (f) => <span className="whitespace-nowrap">{formatDate(f.createdAt)}</span>,
  },
];

const initial: TableQuery = { sort: "severity", dir: "desc", filters: { status: "open" } };

export default function ModerationPage() {
  const { query, change, offset, setOffset, filtered, clear } = useTable(initial);
  const [removing, setRemoving] = useState<Flag | null>(null);
  const { data, error, loading, reload } = useLoad(useCallback(() => listFlags(query, offset), [query, offset]));
  const action = useAction(reload);

  return (
    <>
      <PageHeader title="Moderation" detail={data ? `${data.open} open. Nothing is removed until you decide.` : undefined}>
        {filtered && <Button onClick={clear}>Clear all filters</Button>}
        <Button onClick={reload}>Refresh</Button>
      </PageHeader>
      <ErrorBar message={error} onRetry={reload} />
      <ErrorBar message={action.error} />
      <DataTable
        columns={columns}
        rows={data?.flags ?? []}
        rowKey={(f) => f.id}
        query={query}
        onQuery={change}
        loading={loading}
        empty="Nothing to review here."
        actions={(flag) => (
          <div className="flex justify-end gap-2">
            {flag.mediaUrl && (
              // Opened on request, so nothing disturbing appears unasked.
              <a href={mediaUrl(flag.mediaUrl)} target="_blank" rel="noreferrer" className="self-center font-semibold text-accent">
                Media
              </a>
            )}
            {flag.status === "open" ? (
              <>
                <Button busy={action.busy === flag.id} onClick={() => action.run(flag.id, () => resolveFlag(flag.id, "dismiss"))}>
                  Dismiss
                </Button>
                {flag.targetType !== "chat_report" && (
                  <Button tone="danger" onClick={() => setRemoving(flag)}>
                    Remove
                  </Button>
                )}
              </>
            ) : (
              <Button busy={action.busy === flag.id} onClick={() => action.run(flag.id, () => resolveFlag(flag.id, "reopen"))}>
                Reopen
              </Button>
            )}
          </div>
        )}
      />
      <Pager offset={offset} total={data?.total ?? 0} onChange={setOffset} />
      {removing && (
        <Confirm
          title={`Remove this ${formatLabel(removing.targetType).toLowerCase()}?`}
          confirmLabel="Remove"
          busy={action.busy === removing.id}
          onClose={() => setRemoving(null)}
          onConfirm={async () => {
            await action.run(removing.id, () => resolveFlag(removing.id, "remove"));
            setRemoving(null);
          }}
        >
          <p>It will disappear for everyone. Reopening the case doesn&apos;t bring it back.</p>
        </Confirm>
      )}
    </>
  );
}
