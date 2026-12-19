import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Lambrk Child Safety Standards | Lambrk",
  description: "Lambrk is for adults only and does not tolerate child sexual abuse or exploitation.",
};

const listClass = "mt-3 list-disc space-y-1.5 pl-5";

export default function ChildSafetyPage() {
  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-8 sm:px-6 sm:py-14">
      <article className="space-y-8 rounded-2xl border border-border bg-card px-5 py-7 leading-relaxed sm:px-10 sm:py-10 [&_h2]:mb-2 [&_h2]:text-xl [&_h2]:font-semibold [&_p+p]:mt-3 [&_ul+p]:mt-3">
        <header>
          <h1 className="text-3xl font-bold tracking-tight">Child Safety Standards</h1>
          <p className="mt-3 text-sm">Last updated December 19, 2026. These apply to the Lambrk Android app and website.</p>
          <p className="mt-4">Lambrk has zero tolerance for child sexual abuse and exploitation. These standards set out what is forbidden, how we try to prevent it, how to report it and what we do then. In these standards a child is anyone under 18.</p>
        </header>
        <nav aria-label="Contents">
          <h2>Contents</h2>
          <ol className="list-decimal space-y-1 pl-5">
          <li><a className="underline underline-offset-4" href="#adults-only">Adults only</a></li>
          <li><a className="underline underline-offset-4" href="#never-allowed">Never allowed</a></li>
          <li><a className="underline underline-offset-4" href="#how-we-work-to-prevent-it">How we work to prevent it</a></li>
          <li><a className="underline underline-offset-4" href="#how-to-report">How to report</a></li>
          <li><a className="underline underline-offset-4" href="#encrypted-chats">Encrypted chats</a></li>
          <li><a className="underline underline-offset-4" href="#what-we-do-with-a-report">What we do with a report</a></li>
          <li><a className="underline underline-offset-4" href="#getting-help-now">Getting help now</a></li>
          <li><a className="underline underline-offset-4" href="#advice-for-victims-of-sextortion-or-abuse">Advice for victims of sextortion or abuse</a></li>
          <li><a className="underline underline-offset-4" href="#contact-for-child-safety">Contact for child safety</a></li>
          </ol>
        </nav>
        <section aria-labelledby="adults-only">
          <h2 id="adults-only">1. Adults only</h2>
          <p>Lambrk is only for people aged 18 or over. Every account must give a date of birth before it can be used. An account that gives an age under 18 is closed at once, and the date is not kept.</p>
          <p>Accounts found later to belong to a child are closed. If you think an account belongs to a child, report it.</p>
        </section>
        <section aria-labelledby="never-allowed">
          <h2 id="never-allowed">2. Never allowed</h2>
          <ul className={listClass}>
            <li>Child sexual abuse or exploitation material in any form, including drawn, edited or AI-made.</li>
            <li>Sexual comments about, or sexualised pictures or captions of, any child.</li>
            <li>Grooming: building a child’s trust in order to abuse them, including asking them to keep secrets or move to private chats.</li>
            <li>Sextortion: threatening to share images to get more images, money or sexual acts.</li>
            <li>Trafficking, or offering, asking for or arranging sexual contact with a child.</li>
            <li>Selling, buying, asking for or linking to abuse material.</li>
            <li>Praising, excusing or promoting sexual interest in children, or sharing methods for abusing them.</li>
            <li>Sharing the name, face or other identity of a child who is a victim of an offence.</li>
          </ul>
          <p>This applies everywhere on Lambrk, including private and encrypted chats. Sharing abuse material to raise awareness or to condemn it is also forbidden: report it instead.</p>
        </section>
        <section aria-labelledby="how-we-work-to-prevent-it">
          <h2 id="how-we-work-to-prevent-it">3. How we work to prevent it</h2>
          <ul className={listClass}>
            <li>An age requirement for every account.</li>
            <li>Automatic checks of text and images that the server can read, which flag possible abuse for review by a person.</li>
            <li>Reporting tools in the app, open to anyone.</li>
            <li>A separate queue for child safety reports so they are not lost among other reports.</li>
            <li>Tools to block accounts, restrict who can message you and make your account private.</li>
          </ul>
          <p>No system catches everything. Reports from people matter.</p>
        </section>
        <section aria-labelledby="how-to-report">
          <h2 id="how-to-report">4. How to report</h2>
          <ul className={listClass}>
            <li>Use Report on any post or chat and choose “Child safety”.</li>
            <li>In the app, go to Settings, then Report a child safety concern.</li>
            <li>Email <a className="underline" href="mailto:contact@lambrk.com?subject=Child%20safety">contact@lambrk.com</a>, with or without a Lambrk account.</li>
          </ul>
          <p>Tell us the username, where you saw it, when, and what happened. Do not download, screenshot, forward or repost abuse material, even as evidence: pointing us to it is enough.</p>
        </section>
        <section aria-labelledby="encrypted-chats">
          <h2 id="encrypted-chats">5. Encrypted chats</h2>
          <p>Our servers cannot read encrypted chats. When you report one for child safety from the app, its latest messages are sent to us with your report so that we can act.</p>
        </section>
        <section aria-labelledby="what-we-do-with-a-report">
          <h2 id="what-we-do-with-a-report">6. What we do with a report</h2>
          <ul className={listClass}>
            <li>Child safety reports are reviewed first.</li>
            <li>We remove violating content and close the accounts responsible.</li>
            <li>We preserve the information the law requires.</li>
            <li>We report offences to the police and the relevant authorities, including under India’s Protection of Children from Sexual Offences (POCSO) Act, 2012.</li>
            <li>We cooperate with lawful requests from law enforcement.</li>
          </ul>
        </section>
        <section aria-labelledby="getting-help-now">
          <h2 id="getting-help-now">7. Getting help now</h2>
          <p>If a child is in immediate danger, call 112 or your local emergency number.</p>
          <ul className={listClass}>
            <li>Childline (India): 1098.</li>
            <li>National Cyber Crime Reporting Portal: cybercrime.gov.in, or helpline 1930 for online financial extortion.</li>
          </ul>
        </section>
        <section aria-labelledby="advice-for-victims-of-sextortion-or-abuse">
          <h2 id="advice-for-victims-of-sextortion-or-abuse">8. Advice for victims of sextortion or abuse</h2>
          <p>It is not your fault. Do not pay or send anything more. Block the account after noting its username, tell an adult you trust, and report it to us and to the police.</p>
        </section>
        <section aria-labelledby="contact-for-child-safety">
          <h2 id="contact-for-child-safety">9. Contact for child safety</h2>
          <p>Our contact point for child safety matters, including from authorities, is <a className="underline" href="mailto:contact@lambrk.com">contact@lambrk.com</a>.</p>
        </section>
      </article>
    </main>
  );
}
