"use client";

import { Suspense, useCallback, useState } from "react";
import { PersonCell } from "@/components/admin/Avatar";
import EvidenceList from "@/components/admin/EvidenceList";
import { useSearchParams } from "next/navigation";
import { DataTable, type Column, type TableQuery } from "@/components/admin/DataTable";
import { Badge, Button, Confirm, ErrorBar, PageHeader, Pager, Spinner, Tabs } from "@/components/admin/ui";
import { listReports, resolveReport, type AccountRef, type Report, type ReportKind } from "@/lib/admin/api";
import { mediaUrl } from "@/lib/admin/client";
import { formatDate, formatLabel } from "@/lib/admin/format";
import { useAction, useLoad, useTable } from "@/lib/admin/hooks";

const kinds: { value: ReportKind; label: string }[] = [
  { value: "safety", label: "Child safety" },
  { value: "posts", label: "Posts" },
  { value: "chats", label: "Chats" },
];

const name = (account: AccountRef | null | undefined, otherwise: string) =>
  account ? <PersonCell person={account} /> : <span className="text-muted">{otherwise}</span>;

const person = (key: "reporter" | "reported", label: string, render: Column<Report>["render"]): Column<Report> => ({
  key,
  label,
  sortable: false,
  filter: { type: "text", param: key },
  render,
});

function columnsFor(kind: ReportKind): Column<Report>[] {
  const reporter = person("reporter", "Reported by", (r) => name(r.reporter, "Signed-out visitor"));
  const status: Column<Report> = {
    key: "status",
    label: "Status",
    filter: {
      type: "choices",
      param: "status",
      choices: ["pending", "reviewed", kind === "safety" ? "reported_to_police" : "dismissed"].map((value) => ({
        value,
        label: formatLabel(value),
      })),
    },
    render: (r) => <Badge tone={r.status === "pending" ? "warn" : "neutral"}>{formatLabel(r.status)}</Badge>,
  };
  const date: Column<Report> = {
    key: "date",
    label: "Received",
    filter: { type: "date", param: "date" },
    render: (r) => <span className="whitespace-nowrap">{formatDate(r.createdAt)}</span>,
  };
  const reason: Column<Report> = {
    key: "reason",
    label: "Reason",
    filter: { type: "text", param: "reason" },
    render: (r) => (
      <div className="min-w-52 max-w-sm whitespace-pre-wrap break-words">
        <p className="font-semibold">{r.reason}</p>
        {r.description && <p className="text-muted">{r.description}</p>}
      </div>
    ),
  };

  if (kind === "posts") {
    return [
      reporter,
      reason,
      person("reported", "Post by", (r) => name(r.post?.user, "Unknown")),
      {
        key: "post",
        label: "Post",
        sortable: false,
        render: (r) => {
          const media = r.post?.thumbnailUrl || r.post?.imageUrl;
          return (
            <div className="min-w-48 max-w-xs break-words">
              <p className="line-clamp-3">{r.post?.caption || <span className="text-muted">No caption</span>}</p>
              {r.post?.isDeleted && <Badge tone="bad">Removed</Badge>}{" "}
              {media && (
                <a href={mediaUrl(media)} target="_blank" rel="noreferrer" className="font-semibold text-accent">
                  Open media
                </a>
              )}
            </div>
          );
        },
      },
      status,
      date,
    ];
  }
  const about = person("reported", "About", (r) => name(r.reported, "Not named"));
  if (kind === "chats") return [reporter, about, reason, status, date];
  return [
    reporter,
    about,
    {
      key: "type",
      label: "Type",
      filter: { type: "text", param: "type" },
      render: (r) => formatLabel(r.targetType ?? ""),
    },
    {
      key: "details",
      label: "Details",
      filter: { type: "text", param: "details" },
      render: (r) => (
        <div className="min-w-64 max-w-md break-words">
          <p className="whitespace-pre-wrap font-semibold">{r.details}</p>
          {r.evidence && (
            <details className="mt-1">
              <summary className="cursor-pointer text-accent">Messages sent as evidence</summary>
              <pre className="mt-1 max-h-60 overflow-auto whitespace-pre-wrap break-words rounded-lg bg-surface p-2">{r.evidence}</pre>
            </details>
          )}
        </div>
      ),
    },
    {
      key: "attachments",
      label: "Attachments",
      sortable: false,
      render: (r) => <EvidenceList files={r.attachments ?? []} />,
    },
    status,
    date,
  ];
}

const initial: TableQuery = { sort: "date", dir: "desc", filters: { status: "pending" } };

export default function ReportsPage() {
  // The overview links straight to one kind, which is read from the address.
  return (
    <Suspense fallback={<Spinner />}>
      <Reports />
    </Suspense>
  );
}

function Reports() {
  const asked = useSearchParams().get("kind");
  const [kind, setKind] = useState<ReportKind>(kinds.find((k) => k.value === asked)?.value ?? "safety");

  return (
    <>
      <PageHeader title="Reports" detail="What people have asked you to look at." />
      <Tabs options={kinds} value={kind} onChange={setKind} />
      {kind === "safety" && (
        <p className="rounded-xl bg-amber-500/10 px-4 py-3 text-sm">
          A person must act on every child safety report. Indian law (POCSO s.19) requires reporting to the police.
        </p>
      )}
      {/* Keyed, so each kind starts with its own filters and never shows another's rows. */}
      <ReportTable key={kind} kind={kind} />
    </>
  );
}

function ReportTable({ kind }: { kind: ReportKind }) {
  const { query, change, offset, setOffset, filtered, clear } = useTable(initial);
  const [removing, setRemoving] = useState<Report | null>(null);
  const { data, error, loading, reload } = useLoad(useCallback(() => listReports(kind, query, offset), [kind, query, offset]));
  const action = useAction(reload);
  const set = (report: Report, next: string) => action.run(report.id, () => resolveReport(kind, report.id, next));

  return (
    <>
      <div className="flex justify-end gap-2">
        {filtered && <Button onClick={clear}>Clear all filters</Button>}
        <Button onClick={reload}>Refresh</Button>
      </div>
      <ErrorBar message={error} onRetry={reload} />
      <ErrorBar message={action.error} />
      <DataTable
        columns={columnsFor(kind)}
        rows={data?.reports ?? []}
        rowKey={(r) => r.id}
        query={query}
        onQuery={change}
        loading={loading}
        empty="No reports here."
        actions={(report) =>
          report.status === "pending" ? (
            <div className="flex justify-end gap-2">
              {kind !== "safety" && <Button onClick={() => set(report, "dismissed")}>Dismiss</Button>}
              {report.post && !report.post.isDeleted && (
                <Button tone="danger" onClick={() => setRemoving(report)}>
                  Remove post
                </Button>
              )}
              {kind === "safety" && <Button onClick={() => set(report, "reported_to_police")}>Reported to police</Button>}
              <Button tone="primary" busy={action.busy === report.id} onClick={() => set(report, "reviewed")}>
                Mark reviewed
              </Button>
            </div>
          ) : (
            <Button busy={action.busy === report.id} onClick={() => set(report, "pending")}>
              Reopen
            </Button>
          )
        }
      />
      <Pager offset={offset} total={data?.total ?? 0} onChange={setOffset} />
      {removing && (
        <Confirm
          title="Remove this post?"
          confirmLabel="Remove post"
          busy={action.busy === removing.id}
          onClose={() => setRemoving(null)}
          onConfirm={async () => {
            await action.run(removing.id, () => resolveReport("posts", removing.id, "reviewed", true));
            setRemoving(null);
          }}
        >
          <p>It will disappear for everyone, and the report is marked reviewed.</p>
        </Confirm>
      )}
    </>
  );
}
