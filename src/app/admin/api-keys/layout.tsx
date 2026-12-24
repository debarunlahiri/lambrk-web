import type { ReactNode } from "react";
import SectionNav from "@/components/admin/SectionNav";
import { PageHeader } from "@/components/admin/ui";

export default function ApiKeysLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <PageHeader title="API keys" detail="Let other apps and services use Lambrk." />
      <SectionNav
        label="API keys"
        screens={[
          { href: "/admin/api-keys", label: "Keys" },
          { href: "/admin/api-keys/new", label: "New key" },
          { href: "/admin/api-keys/apis", label: "APIs" },
        ]}
      />
      {children}
    </>
  );
}
