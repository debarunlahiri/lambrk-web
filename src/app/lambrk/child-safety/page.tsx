import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Lambrk Child Safety Standards | Lambrk",
  description: "Lambrk is for adults only and does not tolerate child sexual abuse or exploitation.",
};

const listClass = "mt-3 list-disc space-y-1.5 pl-5";

export default function ChildSafetyPage() {
  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-8 sm:px-6 sm:py-14">
      <article className="space-y-8 rounded-2xl border border-border bg-card px-5 py-7 leading-relaxed sm:px-10 sm:py-10 [&_h2]:mb-2 [&_h2]:text-xl [&_h2]:font-semibold">
        <header>
          <h1 className="text-3xl font-bold tracking-tight">Child Safety Standards</h1>
          <p className="mt-3 text-sm">Last updated December 18, 2026. These apply to the Lambrk Android app and website.</p>
        </header>
        <section>
          <h2>Adults only</h2>
          <p>Lambrk is only for people aged 18 or over. We ask every account for a date of birth and close accounts that are under age.</p>
        </section>
        <section>
          <h2>Never allowed</h2>
          <ul className={listClass}>
            <li>Child sexual abuse or exploitation material, in any form, including drawn or AI-made.</li>
            <li>Grooming, sexualised messages to or about a child, or arranging to meet a child for abuse.</li>
            <li>Sextortion, trafficking, or selling or asking for such material.</li>
            <li>Sharing the identity of a child who is a victim of an offence.</li>
          </ul>
          <p className="mt-3">Accounts that do any of this are removed and reported to the police and the relevant authorities, as the law requires, including under India’s Protection of Children from Sexual Offences (POCSO) Act, 2012.</p>
        </section>
        <section>
          <h2>Report it</h2>
          <p>Use Report on any post or chat and choose “Child safety”, or go to Settings and “Report a child safety concern”. You can also email <a className="underline" href="mailto:contact@lambrk.com?subject=Child%20safety">contact@lambrk.com</a>. Reports about children are reviewed first.</p>
          <p className="mt-3">Encrypted chats can’t be read by our servers. When you report one for child safety from the app, its latest messages are sent to us with your report.</p>
        </section>
        <section>
          <h2>In an emergency</h2>
          <p>If a child is in immediate danger, call 112 or your local emergency number. In India you can call Childline on 1098 and report online at cybercrime.gov.in.</p>
        </section>
      </article>
    </main>
  );
}
