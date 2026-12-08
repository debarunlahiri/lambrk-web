import Link from "next/link";
import type { OutlineItem } from "../../../docs/outline";

export default function OutlineNav({ items, base }: { items: OutlineItem[]; base: string }) {
  const local = (href: string) => href.startsWith(`${base}#`);
  const to = (href: string) => (local(href) ? href.slice(href.indexOf("#")) : href);

  return (
    <ol>
      {items.map((item) => (
        <li key={item.href}>
          {local(item.href) ? (
            <a href={to(item.href)}>{item.title}</a>
          ) : (
            <Link href={item.href}>{item.title}</Link>
          )}
          {item.children && (
            <ul>
              {item.children.map((child) => (
                <li key={child.href}>
                  {local(child.href) ? (
                    <a href={to(child.href)}>{child.title}</a>
                  ) : (
                    <Link href={child.href}>{child.title}</Link>
                  )}
                </li>
              ))}
            </ul>
          )}
        </li>
      ))}
    </ol>
  );
}
