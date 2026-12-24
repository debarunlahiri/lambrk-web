"use client";

import Link from "next/link";
import { Card, ErrorBar, PageHeader, Spinner, Button } from "@/components/admin/ui";
import { getOverview, type Overview } from "@/lib/admin/api";
import { useLoad } from "@/lib/admin/hooks";

export default function OverviewPage() {
  const { data, error, loading, reload } = useLoad(getOverview);
  return (
    <>
      <PageHeader title="Overview" detail="What needs attention, and how the community is doing.">
        <Button onClick={reload} busy={loading && !!data}>
          Refresh
        </Button>
      </PageHeader>
      <ErrorBar message={error} onRetry={reload} />
      {!data ? loading && <Spinner /> : <Dashboard data={data} />}
    </>
  );
}

function Stat({ label, value, note, href, urgent }: { label: string; value: number; note?: string; href?: string; urgent?: boolean }) {
  const card = (
    <Card className={`h-full p-4 ${href ? "hover:bg-surface" : ""} ${urgent && value ? "border-red-500/60" : ""}`}>
      <p className="text-sm text-muted">{label}</p>
      <p className={`text-3xl font-bold tabular-nums ${urgent && value ? "text-red-600" : ""}`}>{value.toLocaleString()}</p>
      {note && <p className="text-xs text-muted">{note}</p>}
    </Card>
  );
  return href ? <Link href={href}>{card}</Link> : card;
}

function Dashboard({ data }: { data: Overview }) {
  const { users, content, queue, signups } = data;
  const peak = Math.max(1, ...signups.map((day) => day.count));
  const grid = "grid grid-cols-2 gap-3 lg:grid-cols-4";
  return (
    <>
      <h2 className="text-sm font-bold">Waiting for review</h2>
      <div className={grid}>
        <Stat label="Child safety reports" value={queue.safetyReports} href="/admin/reports?kind=safety" urgent note="Act on these first" />
        <Stat label="Flagged content" value={queue.flags} href="/admin/moderation" />
        <Stat label="Post reports" value={queue.postReports} href="/admin/reports?kind=posts" />
        <Stat label="Chat reports" value={queue.chatReports} href="/admin/reports?kind=chats" />
      </div>
      <h2 className="text-sm font-bold">Community</h2>
      <div className={grid}>
        <Stat label="Accounts" value={users.total} note={`${users.newThisWeek} new this week`} href="/admin/users" />
        <Stat label="Active in 24 hours" value={users.activeToday} note={`${users.banned} banned`} />
        <Stat label="Posts" value={content.posts} note={`${content.comments.toLocaleString()} comments`} />
        <Stat label="Crashes in 24 hours" value={data.crashesToday} href="/admin/crashes" />
      </div>
      <Card className="p-4">
        <h2 className="text-sm font-bold">Sign-ups, last {signups.length} days (UTC)</h2>
        <ol className="mt-4 flex h-40 items-end gap-1">
          {signups.map((day) => (
            <li key={day.date} title={`${day.date}: ${day.count}`} className="flex h-full flex-1 flex-col justify-end gap-1 text-center">
              <span className="text-xs tabular-nums text-muted">{day.count || ""}</span>
              <span className="rounded-t bg-accent" style={{ height: `${(day.count / peak) * 80}%`, minHeight: day.count ? 4 : 1 }} />
              <span className="text-[10px] text-muted">{day.date.slice(8)}</span>
              <span className="sr-only">
                {day.date}: {day.count} sign-ups
              </span>
            </li>
          ))}
        </ol>
      </Card>
    </>
  );
}
