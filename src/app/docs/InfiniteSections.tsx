"use client";

import { Fragment, useEffect, useRef, useState, type ReactNode } from "react";
import { loadSections } from "./load-sections";

type Props = { slug: string; page: number; total: number; children: ReactNode };

export default function InfiniteSections({ slug, page, total, children }: Props) {
  const [batches, setBatches] = useState<ReactNode[]>([]);
  const [failed, setFailed] = useState(false);
  const sentinel = useRef<HTMLDivElement>(null);
  const next = page + batches.length + 1;

  useEffect(() => {
    const element = sentinel.current;
    if (!element || failed || next > total) return;
    let active = true;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        loadSections(slug, next).then(
          (batch) => active && setBatches((current) => [...current, batch]),
          () => active && setFailed(true),
        );
      },
      { rootMargin: "800px" },
    );
    observer.observe(element);
    return () => {
      active = false;
      observer.disconnect();
    };
  }, [slug, next, total, failed]);

  // Links to something already on screen scroll to it instead of navigating.
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey) return;
      const link = (event.target as Element).closest?.("a[href*='#']");
      if (!(link instanceof HTMLAnchorElement)) return;
      const url = new URL(link.href);
      if (url.pathname.replace(/\/page\/\d+$/, "") !== `/docs/${slug}`) return;
      const target = document.getElementById(url.hash.slice(1));
      if (!target) return;
      event.preventDefault();
      target.scrollIntoView();
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [slug]);

  return (
    <>
      {children}
      {batches.map((batch, index) => (
        <Fragment key={index}>{batch}</Fragment>
      ))}
      {next <= total && (
        <div ref={sentinel} className="docs-load-more" aria-live="polite">
          {failed ? (
            <button type="button" onClick={() => setFailed(false)}>
              Could not load more. Try again
            </button>
          ) : (
            "Loading more..."
          )}
        </div>
      )}
    </>
  );
}
