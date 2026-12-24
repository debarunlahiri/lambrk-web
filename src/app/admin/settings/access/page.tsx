"use client";

import OriginsForm from "@/components/admin/settings/OriginsForm";
import { ErrorBar, Spinner } from "@/components/admin/ui";
import { getSettings } from "@/lib/admin/api";
import { useLoad } from "@/lib/admin/hooks";

export default function WebAccessPage() {
  const { data, error, loading, reload } = useLoad(getSettings);
  return (
    <>
      <ErrorBar message={error} onRetry={reload} />
      {data ? <OriginsForm saved={data.allowedOrigins} onSaved={reload} /> : loading && <Spinner />}
    </>
  );
}
