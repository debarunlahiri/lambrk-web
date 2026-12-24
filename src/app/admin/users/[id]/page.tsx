"use client";

/* eslint-disable @next/next/no-img-element -- uploads come from the API's own address */
import { useCallback, useState, type ReactNode } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, Ban, Check, Copy, LogOut, ShieldCheck } from "lucide-react";
import Avatar from "@/components/admin/Avatar";
import BanDialog from "@/components/admin/BanDialog";
import { Badge, Button, Card, Confirm, ErrorBar, Spinner } from "@/components/admin/ui";
import { getUser, signOutUser, type UserDetail } from "@/lib/admin/api";
import { mediaUrl } from "@/lib/admin/client";
import { formatDate, GENDER_LABELS } from "@/lib/admin/format";
import { useAction, useLoad } from "@/lib/admin/hooks";
import Activity from "./Activity";

export default function UserPage() {
  const { id } = useParams<{ id: string }>();
  const { data: user, error, loading, reload } = useLoad(useCallback(() => getUser(id), [id]));
  return (
    <>
      <Link href="/admin/users" className="inline-flex w-fit items-center gap-2 text-sm font-semibold text-muted hover:text-foreground">
        <ArrowLeft size={16} /> All users
      </Link>
      <ErrorBar message={error} onRetry={reload} />
      {/* The last account's details are not shown while another's load. */}
      {user?.id === id ? <Profile user={user} reload={reload} /> : loading && <Spinner />}
    </>
  );
}

function Profile({ user, reload }: { user: UserDetail; reload: () => void }) {
  const [banning, setBanning] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const action = useAction(reload);
  const name = user.displayName || user.username;
  const { counts } = user;

  return (
    <>
      <Card className="overflow-hidden">
        <div className="h-32 bg-gradient-to-br from-accent/40 to-surface sm:h-44">
          {user.coverUrl && <img src={mediaUrl(user.coverUrl)} alt="" className="h-full w-full object-cover" />}
        </div>
        <div className="flex flex-wrap items-end gap-4 px-5 pb-5">
          <Avatar person={user} className="relative -mt-10 h-24 w-24 border-4 border-card bg-surface text-3xl" />
          <div className="min-w-0 flex-1 basis-56">
            <h1 className="break-words text-2xl font-bold tracking-tight">{name}</h1>
            <p className="text-sm text-muted">@{user.username}</p>
            <div className="mt-2 flex flex-wrap gap-2">
              <Badge tone={user.isBanned ? "bad" : "good"}>{user.isBanned ? "Banned" : "Active"}</Badge>
              {user.emailVerified && <Badge tone="good">Email verified</Badge>}
              {user.privateAccount && <Badge>Private account</Badge>}
              {user.googleSignIn && <Badge>Google sign-in</Badge>}
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button onClick={() => setSigningOut(true)}>
              <LogOut size={15} /> Sign out everywhere
            </Button>
            <Button tone={user.isBanned ? "secondary" : "danger"} onClick={() => setBanning(true)}>
              {user.isBanned ? <ShieldCheck size={15} /> : <Ban size={15} />}
              {user.isBanned ? "Unban" : "Ban account"}
            </Button>
          </div>
        </div>
        {user.isBanned && user.banReason && <p className="border-t border-border bg-red-500/10 px-5 py-3 text-sm text-red-600">Banned: {user.banReason}</p>}
      </Card>

      <ErrorBar message={action.error} />

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-8">
        {(
          [
            ["Posts", counts.posts],
            ["Comments", counts.comments],
            ["Followers", counts.followers],
            ["Following", counts.following],
            ["Karma", user.karma],
            ["Messages", counts.messagesSent],
            ["Reports about", counts.reportsAbout],
            ["Flags", counts.flags],
          ] as const
        ).map(([label, value]) => (
          <Card key={label} className="p-3">
            <p className="text-xs text-muted">{label}</p>
            <p className="text-2xl font-bold tabular-nums">{value.toLocaleString()}</p>
          </Card>
        ))}
      </div>

      <div className="grid items-start gap-4 xl:grid-cols-[22rem_1fr]">
        <div className="flex flex-col gap-4">
          <Facts title="Account">
            <Fact label="Email">{user.email && <Copyable value={user.email} />}</Fact>
            <Fact label="User ID">
              <Copyable value={user.id} />
            </Fact>
            <Fact label="Joined">{formatDate(user.createdAt)}</Fact>
            <Fact label="Last seen">{user.lastSeenAt && formatDate(user.lastSeenAt)}</Fact>
            <Fact label="Profile changed">{formatDate(user.updatedAt)}</Fact>
          </Facts>
          <Facts title="Profile">
            <Fact label="Bio">{user.bio}</Fact>
            <Fact label="Age">{user.age}</Fact>
            <Fact label="Gender">{user.gender && GENDER_LABELS[user.gender]}</Fact>
            <Fact label="Location">{user.location}</Fact>
            <Fact label="Region">{user.region}</Fact>
            <Fact label="Country">{user.country}</Fact>
            <Fact label="Website">{user.website}</Fact>
          </Facts>
          <Facts title="Devices and chats">
            <Fact label="Signed-in sessions">{counts.sessions}</Fact>
            <Fact label="Notification devices">{counts.pushDevices}</Fact>
            <Fact label="Chat key from">{user.chatKey?.device}</Fact>
            <Fact label="Android">{user.chatKey?.osVersion}</Fact>
            <Fact label="App version">{user.chatKey?.appVersion}</Fact>
            <Fact label="Chat PIN">{user.chatKey && (user.chatKey.hasPin ? "Set" : "Not set")}</Fact>
          </Facts>
          <Facts title="Community">
            <Fact label="Communities created">{counts.communitiesCreated}</Fact>
            <Fact label="Communities joined">{counts.communitiesJoined}</Fact>
            <Fact label="Live stories">{counts.stories}</Fact>
            <Fact label="Reports made">{counts.reportsMade}</Fact>
          </Facts>
        </div>
        <Activity user={user} onChanged={reload} />
      </div>

      {banning && <BanDialog user={user} onDone={reload} onClose={() => setBanning(false)} />}
      {signingOut && (
        <Confirm
          title={`Sign @${user.username} out everywhere?`}
          confirmLabel="Sign out"
          busy={!!action.busy}
          onClose={() => setSigningOut(false)}
          onConfirm={async () => {
            await action.run("signout", () => signOutUser(user.id));
            setSigningOut(false);
          }}
        >
          <p>Every session ends and notifications stop until they sign in again. A session already open can last until its token expires.</p>
        </Confirm>
      )}
    </>
  );
}

const Facts = ({ title, children }: { title: string; children: ReactNode }) => (
  <Card className="p-4">
    <h2 className="mb-2 text-sm font-bold">{title}</h2>
    <dl className="divide-y divide-border text-sm">{children}</dl>
  </Card>
);

function Fact({ label, children }: { label: string; children?: ReactNode }) {
  const empty = children === null || children === undefined || children === "" || children === false;
  return (
    <div className="flex items-start justify-between gap-4 py-2">
      <dt className="shrink-0 text-muted">{label}</dt>
      <dd className="min-w-0 break-words text-right">{empty ? <span className="text-muted">—</span> : children}</dd>
    </div>
  );
}

function Copyable({ value }: { value: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      title="Copy"
      onClick={() => navigator.clipboard.writeText(value).then(() => setCopied(true))}
      className="inline-flex items-center gap-1.5 break-all text-right hover:text-accent"
    >
      {value}
      {copied ? <Check size={13} className="shrink-0" /> : <Copy size={13} className="shrink-0 text-muted" />}
    </button>
  );
}
