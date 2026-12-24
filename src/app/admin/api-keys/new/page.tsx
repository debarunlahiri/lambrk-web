"use client";

import ConnectGuide from "@/components/admin/api-keys/ConnectGuide";
import CreateKeyForm from "@/components/admin/api-keys/CreateKeyForm";
import { ErrorBar, Spinner } from "@/components/admin/ui";
import { getApiKeys } from "@/lib/admin/api";
import { useLoad } from "@/lib/admin/hooks";

export default function NewKeyPage() {
  const { data, error, loading, reload } = useLoad(getApiKeys);
  return (
    <div className="flex w-full max-w-3xl flex-col gap-5">
      <ErrorBar message={error} onRetry={reload} />
      {data ? <CreateKeyForm apis={data.apis} onCreated={reload} /> : loading && <Spinner />}
      <ConnectGuide />
    </div>
  );
}
