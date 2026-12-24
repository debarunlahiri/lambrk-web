"use client";

import { useCallback, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { PersonCell } from "@/components/admin/Avatar";
import BanDialog from "@/components/admin/BanDialog";
import { DataTable, type Column, type TableQuery } from "@/components/admin/DataTable";
import { Badge, Button, ErrorBar, PageHeader, Pager, SearchBox } from "@/components/admin/ui";
import { listUsers, type AdminUser } from "@/lib/admin/api";
import { formatDate, GENDER_LABELS } from "@/lib/admin/format";
import { useLoad, useTable } from "@/lib/admin/hooks";

const columns: Column<AdminUser>[] = [
  {
    key: "user",
    label: "User",
    filter: { type: "text", param: "user" },
    render: (u) => (
      <PersonCell person={u}>
        <Link href={`/admin/users/${u.id}`} className="font-semibold hover:text-accent">
          {u.displayName || u.username}
        </Link>
      </PersonCell>
    ),
  },
  {
    key: "email",
    label: "Email",
    filter: {
      type: "text",
      param: "email",
      options: {
        param: "emailState",
        choices: [
          { value: "verified", label: "Verified" },
          { value: "unverified", label: "Unverified" },
          { value: "none", label: "No email" },
        ],
      },
    },
    render: (u) => (
      <span className="whitespace-nowrap">
        {u.email ?? <span className="text-muted">No email</span>} {u.email && !u.emailVerified && <Badge tone="warn">Unverified</Badge>}
      </span>
    ),
  },
  {
    key: "gender",
    label: "Gender",
    filter: {
      type: "choices",
      param: "gender",
      choices: [
        ...Object.entries(GENDER_LABELS).map(([value, label]) => ({ value, label })),
        { value: "unset", label: "Not given" },
      ],
    },
    render: (u) => (u.gender ? GENDER_LABELS[u.gender] : <span className="text-muted">Not given</span>),
  },
  { key: "posts", label: "Posts", align: "right", filter: { type: "number", param: "posts" }, render: (u) => u.posts },
  { key: "comments", label: "Comments", align: "right", filter: { type: "number", param: "comments" }, render: (u) => u.comments },
  { key: "karma", label: "Karma", align: "right", filter: { type: "number", param: "karma" }, render: (u) => u.karma },
  {
    key: "joined",
    label: "Joined",
    filter: { type: "date", param: "joined" },
    render: (u) => <span className="whitespace-nowrap">{formatDate(u.createdAt)}</span>,
  },
  {
    key: "seen",
    label: "Last seen",
    filter: { type: "date", param: "seen" },
    render: (u) => <span className="whitespace-nowrap">{u.lastSeenAt ? formatDate(u.lastSeenAt) : "Never"}</span>,
  },
  {
    key: "status",
    label: "Status",
    filter: {
      type: "choices",
      param: "status",
      choices: [
        { value: "active", label: "Active" },
        { value: "banned", label: "Banned" },
      ],
    },
    render: (u) =>
      u.isBanned ? (
        <span title={u.banReason ?? undefined}>
          <Badge tone="bad">Banned</Badge>
          <span className="block max-w-48 truncate text-xs text-muted">{u.banReason}</span>
        </span>
      ) : (
        <Badge tone="good">Active</Badge>
      ),
  },
];

const initial: TableQuery = { sort: "joined", dir: "desc", filters: {} };

export default function UsersPage() {
  const { search, onSearch, q, query, change, offset, setOffset, filtered, clear } = useTable(initial);
  const [target, setTarget] = useState<AdminUser | null>(null);
  const { data, error, loading, reload } = useLoad(useCallback(() => listUsers(q, query, offset), [q, query, offset]));
  const router = useRouter();
  return (
    <>
      <PageHeader title="Users" detail={data ? `${data.total.toLocaleString()} ${filtered ? "matching " : ""}accounts` : undefined}>
        <Button onClick={reload}>Refresh</Button>
      </PageHeader>
      <div className="flex flex-wrap items-center gap-3">
        <SearchBox value={search} onChange={onSearch} placeholder="Search username, name or email" />
        {filtered && <Button onClick={clear}>Clear all filters</Button>}
      </div>
      <ErrorBar message={error} onRetry={reload} />
      <DataTable
        columns={columns}
        rows={data?.users ?? []}
        rowKey={(u) => u.id}
        query={query}
        onQuery={change}
        loading={loading}
        onOpen={(u) => router.push(`/admin/users/${u.id}`)}
        empty="No accounts match."
        actions={(user) => (
          <Button
            tone={user.isBanned ? "secondary" : "danger"}
            onClick={() => setTarget(user)}
          >
            {user.isBanned ? "Unban" : "Ban"}
          </Button>
        )}
      />
      <Pager offset={offset} total={data?.total ?? 0} onChange={setOffset} />
      {target && <BanDialog user={target} onDone={reload} onClose={() => setTarget(null)} />}
    </>
  );
}
