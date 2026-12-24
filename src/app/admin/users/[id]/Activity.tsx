"use client";

/* eslint-disable @next/next/no-img-element -- uploads come from the API's own address */
import { useCallback, useState, type ReactNode } from "react";
import { Badge, Button, Card, Confirm, ErrorBar, Pager, Spinner, Tabs } from "@/components/admin/ui";
import { getUserActivity, removeUserContent, type UserActivity, type UserDetail } from "@/lib/admin/api";
import { mediaUrl } from "@/lib/admin/client";
import { formatDate, formatLabel } from "@/lib/admin/format";
import { useAction, useLoad } from "@/lib/admin/hooks";

type Kind = keyof UserActivity;
type Removable = { kind: "posts" | "comments"; id: string };

export default function Activity({ user, onChanged }: { user: UserDetail; onChanged: () => void }) {
  const [kind, setKind] = useState<Kind>("posts");
  const { counts } = user;
  return (
    <section className="flex min-w-0 flex-col gap-3">
      <Tabs
        options={[
          { value: "posts", label: `Posts ${counts.posts}` },
          { value: "comments", label: `Comments ${counts.comments}` },
          { value: "reports", label: `Reports ${counts.reportsAbout}` },
          { value: "flags", label: `Flags ${counts.flags}` },
          { value: "security", label: "Security" },
          { value: "crashes", label: `Crashes ${counts.crashes}` },
        ]}
        value={kind}
        onChange={setKind}
      />
      {/* Keyed, so one tab never shows another's rows or page number. */}
      <ActivityList key={kind} userId={user.id} kind={kind} onChanged={onChanged} />
    </section>
  );
}

function ActivityList({ userId, kind, onChanged }: { userId: string; kind: Kind; onChanged: () => void }) {
  const [offset, setOffset] = useState(0);
  const [removing, setRemoving] = useState<Removable | null>(null);
  const { data, error, loading, reload } = useLoad(useCallback(() => getUserActivity(userId, kind, offset), [userId, kind, offset]));
  const action = useAction(() => {
    reload();
    onChanged();
  });
  const items = data?.items ?? [];

  return (
    <>
      <ErrorBar message={error} onRetry={reload} />
      <ErrorBar message={action.error} />
      {!items.length ? (
        loading ? (
          <Spinner />
        ) : (
          <Card className="px-4 py-14 text-center text-sm text-muted">Nothing here.</Card>
        )
      ) : (
        <Card className={`divide-y divide-border ${loading ? "opacity-60" : ""}`}>
          {items.map((item) => (
            <Row key={item.id} kind={kind} item={item} onRemove={setRemoving} />
          ))}
        </Card>
      )}
      <Pager offset={offset} total={data?.total ?? 0} onChange={setOffset} />
      {removing && (
        <Confirm
          title={`Remove this ${removing.kind === "posts" ? "post" : "comment"}?`}
          confirmLabel="Remove"
          busy={action.busy === removing.id}
          onClose={() => setRemoving(null)}
          onConfirm={async () => {
            await action.run(removing.id, () => removeUserContent(userId, removing.kind, removing.id));
            setRemoving(null);
          }}
        >
          <p>It will disappear for everyone, and can&apos;t be brought back from here.</p>
        </Confirm>
      )}
    </>
  );
}

function Line({ title, detail, badges, date, children }: { title: ReactNode; detail?: ReactNode; badges?: ReactNode; date: string; children?: ReactNode }) {
  return (
    <div className="flex items-start gap-3 p-4">
      <div className="min-w-0 flex-1">
        <div className="break-words text-sm font-semibold">{title}</div>
        {detail && <div className="break-words text-sm text-muted">{detail}</div>}
        <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-muted">
          {badges}
          <span>{formatDate(date)}</span>
        </div>
      </div>
      {children}
    </div>
  );
}

function Row({ kind, item, onRemove }: { kind: Kind; item: UserActivity[Kind]; onRemove: (target: Removable) => void }) {
  if (kind === "posts") {
    const post = item as UserActivity["posts"];
    const picture = post.thumbnailUrl || (post.mediaType === "IMAGE" ? post.imageUrl : null);
    return (
      <Line
        title={post.title || post.caption || "No caption"}
        detail={`${post.upvotes} up · ${post.downvotes} down · ${post.commentCount} comments · ${post.viewCount} views`}
        date={post.createdAt}
        badges={
          <>
            <Badge>{formatLabel(post.mediaType.toLowerCase())}</Badge>
            {post.community && <Badge>{post.community.name}</Badge>}
            {post.isDeleted && <Badge tone="bad">Removed</Badge>}
          </>
        }
      >
        {picture && (
          <a href={mediaUrl(post.imageUrl || picture)} target="_blank" rel="noreferrer" aria-label="Open media">
            <img src={mediaUrl(picture)} alt="" loading="lazy" className="h-16 w-16 rounded-xl bg-surface object-cover" />
          </a>
        )}
        {!post.isDeleted && (
          <Button tone="danger" onClick={() => onRemove({ kind: "posts", id: post.id })}>
            Remove
          </Button>
        )}
      </Line>
    );
  }
  if (kind === "comments") {
    const comment = item as UserActivity["comments"];
    return (
      <Line
        title={comment.content}
        detail={`On @${comment.post.user.username}’s post: ${comment.post.caption || "no caption"}`}
        date={comment.createdAt}
        badges={comment.isDeleted && <Badge tone="bad">Removed</Badge>}
      >
        {!comment.isDeleted && (
          <Button tone="danger" onClick={() => onRemove({ kind: "comments", id: comment.id })}>
            Remove
          </Button>
        )}
      </Line>
    );
  }
  if (kind === "reports") {
    const report = item as UserActivity["reports"];
    return (
      <Line
        title={report.reason}
        date={report.createdAt}
        badges={
          <>
            <Badge tone={report.kind === "Child safety" ? "bad" : "neutral"}>{report.kind}</Badge>
            <Badge tone={report.status === "pending" ? "warn" : "neutral"}>{formatLabel(report.status)}</Badge>
          </>
        }
      />
    );
  }
  if (kind === "flags") {
    const flag = item as UserActivity["flags"];
    return (
      <Line
        title={flag.reason}
        detail={flag.excerpt}
        date={flag.createdAt}
        badges={
          <>
            <Badge tone={flag.severity === "high" ? "bad" : "warn"}>{formatLabel(flag.severity)}</Badge>
            <Badge>{formatLabel(flag.targetType)}</Badge>
            <Badge>{formatLabel(flag.status)}</Badge>
          </>
        }
      />
    );
  }
  if (kind === "security") {
    const event = item as UserActivity["security"];
    return (
      <Line
        title={formatLabel(event.type.toLowerCase())}
        detail={[event.device, event.osVersion, event.appVersion && `app ${event.appVersion}`, event.ip && `IP ${event.ip}`]
          .filter(Boolean)
          .join(" · ")}
        date={event.createdAt}
      />
    );
  }
  const crash = item as UserActivity["crashes"];
  return (
    <Line
      title={<span className="break-all font-mono">{crash.type}</span>}
      detail={crash.message}
      date={crash.createdAt}
      badges={
        <>
          <Badge tone={crash.fatal ? "bad" : "warn"}>{crash.fatal ? "Fatal" : "Handled"}</Badge>
          <span>
            {crash.manufacturer} {crash.model} · app {crash.appVersion}
          </span>
        </>
      }
    />
  );
}
