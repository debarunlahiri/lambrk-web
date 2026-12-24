"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

/** The tabs of a section that has several screens. */
export default function SectionNav({ label, screens }: { label: string; screens: { href: string; label: string }[] }) {
  const pathname = usePathname();
  return (
    <nav aria-label={label} className="flex w-fit max-w-full gap-1 overflow-x-auto rounded-xl bg-surface p-1">
      {screens.map((screen) => {
        const current = pathname.replace(/\/$/, "") === screen.href;
        return (
          <Link
            key={screen.href}
            href={screen.href}
            aria-current={current ? "page" : undefined}
            className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-sm font-semibold ${current ? "bg-card shadow-sm" : "text-muted hover:text-foreground"}`}
          >
            {screen.label}
          </Link>
        );
      })}
    </nav>
  );
}
