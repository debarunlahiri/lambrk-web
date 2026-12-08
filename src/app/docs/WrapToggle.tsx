"use client";

import { useSyncExternalStore } from "react";
import { WrapText } from "lucide-react";

const KEY = "docs-wrap-code";
const EVENT = "docs-wrap-change";
const isWrapped = () => document.documentElement.classList.contains(KEY);

function subscribe(onChange: () => void) {
  try {
    if (localStorage.getItem(KEY) === "1") document.documentElement.classList.add(KEY);
  } catch {}
  window.addEventListener(EVENT, onChange);
  return () => window.removeEventListener(EVENT, onChange);
}

/** One setting for every code block, remembered between visits. */
export default function WrapToggle() {
  const wrapped = useSyncExternalStore(subscribe, isWrapped, () => false);

  function toggle() {
    const next = !wrapped;
    document.documentElement.classList.toggle(KEY, next);
    try {
      localStorage.setItem(KEY, next ? "1" : "0");
    } catch {}
    window.dispatchEvent(new Event(EVENT));
  }

  return (
    <button className="docs-code-copy" type="button" aria-pressed={wrapped} onClick={toggle}>
      <WrapText size={15} aria-hidden="true" />
      <span>Wrap</span>
    </button>
  );
}
