"use client";

import { useState } from "react";
import KeyTable from "@/components/admin/api-keys/KeyTable";
import { Confirm, ErrorBar, Spinner } from "@/components/admin/ui";
import { getApiKeys, revokeApiKey, type ApiKey } from "@/lib/admin/api";
import { useAction, useLoad } from "@/lib/admin/hooks";

export default function KeysPage() {
  const { data, error, loading, reload } = useLoad(getApiKeys);
  const action = useAction(reload);
  const [revoking, setRevoking] = useState<ApiKey | null>(null);

  return (
    <>
      <ErrorBar message={error} onRetry={reload} />
      <ErrorBar message={action.error} />
      {data ? <KeyTable keys={data.keys} apis={data.apis} onRevoke={setRevoking} /> : loading && <Spinner />}
      {revoking && (
        <Confirm
          title={`Revoke ${revoking.name}?`}
          confirmLabel="Revoke key"
          busy={action.busy === revoking.id}
          onClose={() => setRevoking(null)}
          onConfirm={async () => {
            await action.run(revoking.id, () => revokeApiKey(revoking.id));
            setRevoking(null);
          }}
        >
          <p>Whatever uses this key stops working at once. This can&apos;t be undone.</p>
        </Confirm>
      )}
    </>
  );
}
