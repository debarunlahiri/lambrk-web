"use client";

import AccountForm from "@/components/admin/settings/AccountForm";
import { ErrorBar, Spinner } from "@/components/admin/ui";
import { getSettings } from "@/lib/admin/api";
import { useLoad } from "@/lib/admin/hooks";

export default function SettingsPage() {
  const { data, error, loading, reload } = useLoad(getSettings);
  return (
    <>
      <ErrorBar message={error} onRetry={reload} />
      {data ? <AccountForm email={data.email} /> : loading && <Spinner />}
    </>
  );
}
