"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown } from "lucide-react";
import type { OutlineItem } from "../../../docs/outline";

const guidePath = (path: string) => path.replace(/\/page\/\d+$/, "");

const holds = (items: OutlineItem[], path: string): boolean =>
  items.some((i) => guidePath(i.href.split("#")[0]) === path || holds(i.children ?? [], path));

type Props = {
  items: OutlineItem[];
  summary: ReactNode;
  className: string;
  iconSize?: number;
  home?: string;
  label?: string;
};

/** A collapsible list whose links are only added to the page once it is needed. */
export default function OutlineTree({ items, summary, className, iconSize = 14, home, label }: Props) {
  const pathname = guidePath(usePathname());
  const [opened, setOpened] = useState(false);
  const render = opened || pathname === home || holds(items, pathname);

  return (
    <details
      className={className}
      onToggle={(event) => {
        if (event.currentTarget.open) setOpened(true);
      }}
    >
      <summary>
        {summary}
        <ChevronDown size={iconSize} aria-hidden="true" />
      </summary>
      {home && (
        <p className="docs-overview-entry">
          <Link href={home}>Overview</Link>
        </p>
      )}
      {render && (
        <ul aria-label={label}>
          {items.map((item) => (
            <li key={item.href}>
              {item.children ? (
                <OutlineTree
                  className="docs-subtopics docs-nested"
                  items={item.children}
                  summary={<Link href={item.href}>{item.title}</Link>}
                />
              ) : (
                <Link href={item.href}>{item.title}</Link>
              )}
            </li>
          ))}
        </ul>
      )}
    </details>
  );
}
