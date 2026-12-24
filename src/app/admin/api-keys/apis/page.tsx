"use client";

import { useState } from "react";
import ApiList from "@/components/admin/api-keys/ApiList";
import { Confirm, ErrorBar, Spinner } from "@/components/admin/ui";
import { getApiKeys, setApiExternal, type ApiInfo } from "@/lib/admin/api";
import { useAction, useLoad } from "@/lib/admin/hooks";

export default function ApisPage() {
  const { data, error, loading, reload } = useLoad(getApiKeys);
  const action = useAction(reload);
  const [opening, setOpening] = useState<ApiInfo | null>(null);
  const change = (api: ApiInfo, external: boolean) => action.run(api.id, () => setApiExternal(api.id, external));

  return (
    <>
      <p className="max-w-3xl text-sm text-muted">
        External APIs can be called with a key. A key never acts as a person, and only Notifications lets it do more
        than read. Internal means no key works: Lambrk&apos;s own app and website still use the reading addresses,
        and what is public there stays public.
      </p>
      <ErrorBar message={error} onRetry={reload} />
      <ErrorBar message={action.error} />
      {data ? (
        <ApiList
          apis={data.apis}
          busy={action.busy}
          onToggle={(api) => (api.external ? change(api, false) : setOpening(api))}
        />
      ) : (
        loading && <Spinner />
      )}
      {opening && (
        <Confirm
          title={`Make ${opening.name} external?`}
          confirmLabel="Make external"
          busy={action.busy === opening.id}
          onClose={() => setOpening(null)}
          onConfirm={async () => {
            await change(opening, true);
            setOpening(null);
          }}
        >
          <p>
            {opening.method === "POST"
              ? "Anyone holding a key that includes Notifications will be able to send a notification to every install of the app."
              : `Apps holding a key that includes ${opening.name} will be able to read it.`}
          </p>
        </Confirm>
      )}
    </>
  );
}
