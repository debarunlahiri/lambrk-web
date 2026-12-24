import type { ReactNode } from "react";

/** A part of a settings form: what it is on the left, its fields on the right. */
export default function SettingsRow({ title, detail, children }: { title: string; detail: string; children: ReactNode }) {
  return (
    <section className="grid gap-3 p-5 sm:grid-cols-[14rem_1fr] sm:gap-6">
      <div>
        <h2 className="text-sm font-bold">{title}</h2>
        <p className="mt-1 text-sm text-muted">{detail}</p>
      </div>
      <div className="flex min-w-0 flex-col gap-3">{children}</div>
    </section>
  );
}
