"use client";

import { useState } from "react";
import { setBan } from "@/lib/admin/api";
import { useAction } from "@/lib/admin/hooks";
import { Confirm, ErrorBar, inputClass } from "./ui";

/** Bans an account, with a reason, or lifts the ban. */
export default function BanDialog({
  user,
  onDone,
  onClose,
}: {
  user: { id: string; username: string; isBanned: boolean };
  onDone: () => void;
  onClose: () => void;
}) {
  const [reason, setReason] = useState("");
  const action = useAction(onDone);
  return (
    <Confirm
      title={`${user.isBanned ? "Unban" : "Ban"} @${user.username}?`}
      confirmLabel={user.isBanned ? "Unban" : "Ban account"}
      busy={!!action.busy}
      disabled={!user.isBanned && !reason.trim()}
      onClose={onClose}
      onConfirm={async () => {
        if (await action.run(user.id, () => setBan(user.id, !user.isBanned, reason.trim()))) onClose();
      }}
    >
      {user.isBanned ? (
        <p>They will be able to sign in again.</p>
      ) : (
        <>
          <p>They are signed out and can&apos;t sign in again. A session already open can last until its token expires.</p>
          <label className="flex flex-col gap-1 font-medium">
            Reason
            <textarea rows={3} maxLength={500} value={reason} onChange={(e) => setReason(e.target.value)} className={inputClass} />
          </label>
        </>
      )}
      <ErrorBar message={action.error} />
    </Confirm>
  );
}
