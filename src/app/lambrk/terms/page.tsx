import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Lambrk Terms of Use | Lambrk",
  description: "The terms for using Lambrk.",
};

export default function TermsPage() {
  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-8 sm:px-6 sm:py-14">
      <article className="space-y-8 rounded-2xl border border-border bg-card px-5 py-7 leading-relaxed sm:px-10 sm:py-10 [&_h2]:mb-2 [&_h2]:text-xl [&_h2]:font-semibold">
        <header>
          <h1 className="text-3xl font-bold tracking-tight">Terms of Use</h1>
          <p className="mt-3 text-sm">Last updated December 19, 2026. These apply to the Lambrk Android app and website.</p>
        </header>
        <section>
          <h2>Using Lambrk</h2>
          <p>By creating an account or using Lambrk you agree to these terms, the Privacy Policy and the Community Guidelines.</p>
        </section>
        <section>
          <h2>Who can use it</h2>
          <p>You must be 18 or over and give your true date of birth. One person is responsible for each account.</p>
        </section>
        <section>
          <h2>Your account</h2>
          <p>Keep your password, recovery token and encryption PIN safe. You are responsible for what happens through your account.</p>
        </section>
        <section>
          <h2>Your content</h2>
          <p>What you post stays yours. You allow us to store, show and deliver it so the service can work. Only post what you have the right to share.</p>
        </section>
        <section>
          <h2>What we may do</h2>
          <p>We may remove content, limit features or close accounts that break these terms or the law, and report offences to the authorities.</p>
        </section>
        <section>
          <h2>The service</h2>
          <p>Lambrk is provided as it is. Features can change and the service may be unavailable at times.</p>
        </section>
        <section>
          <h2>Contact</h2>
          <p>contact@lambrk.com</p>
        </section>
      </article>
    </main>
  );
}
