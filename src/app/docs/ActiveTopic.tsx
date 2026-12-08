"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

const guidePath = (path: string) => path.replace(/\/page\/\d+$/, "");

/** Scrolls only the sidebar that holds the link, never the page itself. */
function reveal(link: HTMLElement) {
  let box = link.parentElement;
  while (box && box !== document.body) {
    const { overflowY } = getComputedStyle(box);
    if (/(auto|scroll)/.test(overflowY) && box.scrollHeight > box.clientHeight) {
      const a = link.getBoundingClientRect();
      const b = box.getBoundingClientRect();
      if (a.top < b.top || a.bottom > b.bottom) {
        box.scrollTop += a.top - b.top - box.clientHeight / 2;
      }
      return;
    }
    box = box.parentElement;
  }
}

/** Marks the topic being read in the left sidebar and the "On this page" rail. */
export default function ActiveTopic() {
  const pathname = usePathname();

  useEffect(() => {
    let frame = 0;
    let previous: string | undefined;

    const update = () => {
      frame = 0;
      let id = "";
      // The last heading above the reading line is the current topic.
      document
        .querySelectorAll<HTMLElement>('.docs-article-section[id], .docs-article [id*="--"]')
        .forEach((element) => {
          if (element.getBoundingClientRect().top <= 140) id = element.id;
        });
      if (id === previous) return;
      previous = id;

      document.querySelectorAll(".docs-sidebar, .docs-rail").forEach((area) => {
        let current: HTMLAnchorElement | undefined;
        let page: HTMLAnchorElement | undefined;
        area.querySelectorAll<HTMLAnchorElement>("a[href]").forEach((link) => {
          link.removeAttribute("aria-current");
          const url = new URL(link.href);
          if (guidePath(url.pathname) !== guidePath(pathname)) return;
          if (id && url.hash === `#${id}`) current = link;
          else if (!url.hash) page ??= link;
        });

        const target = current ?? page;
        if (!target) return;
        target.setAttribute("aria-current", "location");
        for (let node = target.parentElement; node && node !== area; node = node.parentElement) {
          if (node instanceof HTMLDetailsElement) node.open = true;
        }
        requestAnimationFrame(() => reveal(target));
      });
    };

    const schedule = () => {
      frame ||= requestAnimationFrame(update);
    };

    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [pathname]);

  return null;
}
