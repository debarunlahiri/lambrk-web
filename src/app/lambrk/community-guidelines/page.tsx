import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Lambrk Community Guidelines | Lambrk",
  description: "What is and is not allowed on Lambrk.",
};

const listClass = "mt-3 list-disc space-y-1.5 pl-5";

export default function CommunityGuidelinesPage() {
  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-8 sm:px-6 sm:py-14">
      <article className="space-y-8 rounded-2xl border border-border bg-card px-5 py-7 leading-relaxed sm:px-10 sm:py-10 [&_h2]:mb-2 [&_h2]:text-xl [&_h2]:font-semibold">
        <header>
          <h1 className="text-3xl font-bold tracking-tight">Community Guidelines</h1>
          <p className="mt-3 text-sm">Last updated December 19, 2026. These apply to the Lambrk Android app and website.</p>
        </header>
        <section>
          <h2>Be decent</h2>
          <ul className={listClass}>
            <li>No harassment, bullying, threats or hate.</li>
            <li>No violence, self-harm encouragement or dangerous acts.</li>
            <li>No nudity or sexual content involving anyone without consent.</li>
          </ul>
        </section>
        <section>
          <h2>Children</h2>
          <ul className={listClass}>
            <li>Lambrk is for adults only.</li>
            <li>Any content that sexualises or endangers a child is removed and reported to the police.</li>
          </ul>
        </section>
        <section>
          <h2>Be honest</h2>
          <ul className={listClass}>
            <li>No spam, scams, fake giveaways or impersonation.</li>
            <li>Don&apos;t ask people for passwords, codes or money.</li>
          </ul>
        </section>
        <section>
          <h2>Respect privacy</h2>
          <p>Don&apos;t share someone&apos;s private information, photos or messages without permission.</p>
        </section>
        <section>
          <h2>Report it</h2>
          <p>Use Report on a post or chat, or Settings, then Report a child safety concern.</p>
        </section>
      </article>
    </main>
  );
}
