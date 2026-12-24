"use client";

import { useState, type FormEvent } from "react";
import { CheckCircle2, Megaphone, Send, Wrench } from "lucide-react";
import NotificationPreview from "@/components/admin/NotificationPreview";
import { Button, Card, Confirm, ErrorBar, inputClass, PageHeader } from "@/components/admin/ui";
import { sendAnnouncement } from "@/lib/admin/api";
import { formatLabel } from "@/lib/admin/format";
import { useAction } from "@/lib/admin/hooks";

// The server's limits: a push may carry 4 KB in all.
const MAX_TITLE = 100;
const MAX_BODY_BYTES = 3500;

type Type = "maintenance" | "announcement";
const types = [
  { value: "maintenance", label: "Maintenance", detail: "Planned work and downtime", Icon: Wrench },
  { value: "announcement", label: "Announcement", detail: "News and changes", Icon: Megaphone },
] as const;
interface Sent {
  announcementId: string;
  type: Type;
  title: string;
  body: string;
}

export default function AnnouncementsPage() {
  const [type, setType] = useState<Type>("maintenance");
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [replaces, setReplaces] = useState("");
  const [confirming, setConfirming] = useState(false);
  const [sent, setSent] = useState<Sent[]>([]);
  const [delivered, setDelivered] = useState("");
  const action = useAction(() => {});
  const bytes = new TextEncoder().encode(body.trim()).length;
  const missing = !title.trim()
    ? "Add a title"
    : !bytes
      ? "Add a message"
      : bytes > MAX_BODY_BYTES
        ? "Shorten the message"
        : "";
  const ready = !missing;

  const review = (e: FormEvent) => {
    e.preventDefault();
    if (ready) setConfirming(true);
  };

  const send = async () => {
    await action.run("send", async () => {
      const draft = { type, title: title.trim(), body: body.trim() };
      const { announcementId } = await sendAnnouncement({ ...draft, announcementId: replaces });
      setSent((old) => [{ ...draft, announcementId }, ...old.filter((s) => s.announcementId !== announcementId)]);
      setDelivered(draft.title);
      setTitle("");
      setBody("");
      setReplaces("");
    });
    setConfirming(false);
  };

  const counter = (used: number, limit: number) => (
    <span className={`text-xs font-normal tabular-nums ${used > limit ? "text-red-600" : "text-muted"}`}>
      {used.toLocaleString()} / {limit.toLocaleString()}
    </span>
  );

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-5">
      <PageHeader title="Announcements" detail="Push maintenance and other news to every install of the Android app." />
      <ErrorBar message={action.error} />
      {delivered && (
        <p role="status" className="flex items-center gap-2 rounded-xl bg-green-500/10 px-4 py-3 text-sm text-green-700 dark:text-green-400">
          <CheckCircle2 size={16} className="shrink-0" />
          <span className="min-w-0 break-words">&ldquo;{delivered}&rdquo; was sent.</span>
        </p>
      )}
      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <Card className="p-5">
          <form onSubmit={review} className="flex flex-col gap-5">
            <fieldset className="grid gap-3 sm:grid-cols-2">
              <legend className="mb-2 text-sm font-semibold">Kind</legend>
              {types.map(({ value, label, detail, Icon }) => (
                <label
                  key={value}
                  className="flex cursor-pointer items-center gap-3 rounded-xl border border-border p-3 has-checked:border-accent has-checked:bg-accent/10 has-focus-visible:outline-2 has-focus-visible:outline-accent"
                >
                  <input
                    type="radio"
                    name="kind"
                    value={value}
                    checked={type === value}
                    onChange={() => setType(value)}
                    className="sr-only"
                  />
                  <Icon size={18} className={type === value ? "text-accent" : "text-muted"} />
                  <span>
                    <span className="block text-sm font-semibold">{label}</span>
                    <span className="block text-xs text-muted">{detail}</span>
                  </span>
                </label>
              ))}
            </fieldset>
            <div className="flex flex-col gap-1.5">
              <div className="flex items-baseline justify-between gap-3 text-sm font-semibold">
                <label htmlFor="announcement-title">Title</label>
                {counter(title.length, MAX_TITLE)}
              </div>
              <input
                id="announcement-title"
                maxLength={MAX_TITLE}
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  setDelivered("");
                }}
                className={inputClass}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <div className="flex items-baseline justify-between gap-3 text-sm font-semibold">
                <label htmlFor="announcement-body">Message</label>
                {counter(bytes, MAX_BODY_BYTES)}
              </div>
              <textarea
                id="announcement-body"
                rows={9}
                value={body}
                onChange={(e) => {
                  setBody(e.target.value);
                  setDelivered("");
                }}
                className={`${inputClass} resize-y`}
              />
              <p className="text-xs text-muted">Put the important part first. The limit counts bytes, so emoji use more of it.</p>
            </div>
            {replaces && (
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-amber-500/10 px-3 py-2 text-sm">
                This replaces an earlier notification.
                <Button onClick={() => setReplaces("")}>Send as new instead</Button>
              </div>
            )}
            <div className="flex flex-wrap items-center justify-end gap-3 border-t border-border pt-4">
              <span className="mr-auto text-sm text-muted">{missing || "Ready to review"}</span>
              <Button type="submit" tone="primary" disabled={!ready}>
                <Send size={15} /> Review and send
              </Button>
            </div>
          </form>
        </Card>
        <div className="flex flex-col gap-5 lg:sticky lg:top-6">
          <Card className="p-4">
            <h2 className="mb-3 text-sm font-semibold">On the phone</h2>
            <NotificationPreview title={title} body={body} />
          </Card>
          {sent.length > 0 && (
            <Card className="p-4">
              <h2 className="text-sm font-semibold">Sent since you opened this page</h2>
              <ul className="mt-2 divide-y divide-border">
                {sent.map((item) => (
                  <li key={item.announcementId} className="flex items-center gap-3 py-2.5">
                    <div className="mr-auto min-w-0">
                      <p className="truncate text-sm font-semibold">{item.title}</p>
                      <p className="text-xs text-muted">{formatLabel(item.type)}</p>
                    </div>
                    <Button
                      onClick={() => {
                        setType(item.type);
                        setTitle(item.title);
                        setBody(item.body);
                        setReplaces(item.announcementId);
                      }}
                    >
                      Update
                    </Button>
                  </li>
                ))}
              </ul>
            </Card>
          )}
        </div>
      </div>
      {confirming && (
        <Confirm
          title="Send to everyone?"
          confirmLabel="Send now"
          busy={action.busy === "send"}
          onClose={() => setConfirming(false)}
          onConfirm={send}
        >
          <NotificationPreview title={title.trim()} body={body.trim()} />
          <p>This goes to every install of the app. A sent notification can&apos;t be taken back.</p>
        </Confirm>
      )}
    </div>
  );
}
