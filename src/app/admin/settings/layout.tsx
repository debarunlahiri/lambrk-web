import type { ReactNode } from "react";
import SectionNav from "@/components/admin/SectionNav";
import { PageHeader } from "@/components/admin/ui";

export default function SettingsLayout({ children }: { children: ReactNode }) {
  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-5">
      <PageHeader title="Settings" detail="Your admin sign-in, and where the admin may be opened from." />
      <SectionNav
        label="Settings"
        screens={[
          { href: "/admin/settings", label: "Sign-in" },
          { href: "/admin/settings/access", label: "Web access" },
        ]}
      />
      {children}
    </div>
  );
}
