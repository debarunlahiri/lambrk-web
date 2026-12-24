import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Security and Encryption | Lambrk",
  description: "How Lambrk protects your chats and account, what encryption covers, and where its limits are.",
};

const linkClass = "underline underline-offset-4";

const sections: { id: string; title: string; content: React.ReactNode }[] = [
  {
    id: "encrypted-chats",
    title: "Encrypted chats",
    content: (
      <>
        <p>
          Chats in the Lambrk Android app are end-to-end encrypted by default. A message is locked on your phone and
          opened on the phones of the people in the chat. Our servers deliver it but cannot read it.
        </p>
        <p>
          A chat becomes encrypted once everyone in it has an up-to-date app that has set itself up. Until then we can
          read its messages. Chat info shows which state a chat is in, and lets you switch encryption on or off; in a
          group, only an admin can switch it off.
        </p>
        <p>The website cannot show or send encrypted messages. Use the Android app for those chats.</p>
      </>
    ),
  },
  {
    id: "what-is-protected",
    title: "What is protected, and what is not",
    content: (
      <>
        <p>In an encrypted chat, these are hidden from us:</p>
        <ul>
          <li>the words of your messages;</li>
          <li>photos, videos, documents and other files, including their names;</li>
          <li>shared and live locations.</li>
        </ul>
        <p>To deliver messages and keep the service safe, we can still see:</p>
        <ul>
          <li>who is in a chat, who sent each message and when, and roughly how large it is;</li>
          <li>reactions, replies, forwarding marks, typing, and delivery and read times;</li>
          <li>how long a live location is shared for;</li>
          <li>the phone model, app version and IP address when encryption settings change.</li>
        </ul>
        <p>Messages sent before a chat became encrypted stay readable by us.</p>
      </>
    ),
  },
  {
    id: "chat-pin",
    title: "Your Chat PIN",
    content: (
      <>
        <p>
          One Chat PIN covers all your encrypted chats. It lets you open them on a new phone or after reinstalling the
          app. You can set, change or remove it in the app under Settings, then Privacy.
        </p>
        <ul>
          <li>We never receive your PIN, so we cannot tell it to you or reset it.</li>
          <li>
            The backup it protects is locked before it leaves your phone. A short or easy PIN is easier for someone to
            guess, so choose a long one that you use nowhere else.
          </li>
          <li>Removing your PIN deletes the backup from our servers.</li>
          <li>Without your old phone and without your PIN, your earlier encrypted messages cannot be recovered.</li>
        </ul>
      </>
    ),
  },
  {
    id: "starting-again",
    title: "If you forget your PIN",
    content: (
      <>
        <p>
          You can start again with a new PIN. First we check it is you, with a code sent to your verified email address,
          or your password if your account has no email.
        </p>
        <p>
          Starting again cannot bring old messages back: they stay locked to the old key. People you chat with will see
          that your security code has changed.
        </p>
      </>
    ),
  },
  {
    id: "security-codes",
    title: "Security codes",
    content: (
      <>
        <p>
          Each chat has a security code in Chat info. To be sure nobody is in the middle, compare it with the other
          person, ideally face to face. If both phones show the same numbers, you are talking to each other.
        </p>
        <p>
          The app tells you when someone’s code changes. This is normal after they start again or change phones, but if
          you did not expect it, check with them another way. The keys that codes are made from are passed to your
          phone by our servers, so comparing codes is what proves nobody has swapped them.
        </p>
      </>
    ),
  },
  {
    id: "limits",
    title: "Limits you should know",
    content: (
      <ul>
        <li>
          Someone who got hold of your private key could read your earlier messages as well as later ones.
        </li>
        <li>Encryption cannot protect a phone that is unlocked in someone else’s hands, or has harmful software on it.</li>
        <li>Anyone in a chat can copy, screenshot or forward what you send.</li>
        <li>Forwarding into a chat that is not encrypted makes that copy readable by us.</li>
        <li>To show a preview of a link, the app sends the link to our server, even from an encrypted chat.</li>
        <li>Showing a shared location loads Google Maps, so Google receives the place and your IP address.</li>
        <li>Videos and documents you open may stay unlocked in the app’s temporary storage until you sign out.</li>
        <li>If you report an encrypted chat for child safety, its latest messages are sent to us with your report.</li>
        <li>AI replies, catch-up summaries and automatic checks of message text do not work in encrypted chats.</li>
        <li>Our encryption has not yet been audited by an independent security firm.</li>
      </ul>
    ),
  },
  {
    id: "account-security",
    title: "Keeping your account safe",
    content: (
      <>
        <p>
          Connections between the app and our servers are encrypted, and passwords are stored only in a scrambled form
          that cannot be read back.
        </p>
        <ul>
          <li>Use a strong password that you use nowhere else, and verify your email address.</li>
          <li>Keep your phone locked and up to date.</li>
          <li>We will never ask for your password, your Chat PIN or a code we have sent you. Do not share them.</li>
        </ul>
      </>
    ),
  },
  {
    id: "report-a-problem",
    title: "Report a security problem",
    content: (
      <p>
        If you find a weakness, or think someone has got into your account, write to{" "}
        <a className={linkClass} href="mailto:contact@lambrk.com">
          contact@lambrk.com
        </a>
        . Please give us a chance to fix a weakness before telling others about it.
      </p>
    ),
  },
];

export default function SecurityPage() {
  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-8 sm:px-6 sm:py-14">
      <article className="space-y-8 rounded-2xl border border-border bg-card px-5 py-7 leading-relaxed sm:px-10 sm:py-10 [&_h2]:mb-2 [&_h2]:text-xl [&_h2]:font-semibold [&_li+li]:mt-1.5 [&_p+p]:mt-3 [&_p+ul]:mt-3 [&_ul+p]:mt-3 [&_ul]:list-disc [&_ul]:pl-5">
        <header>
          <h1 className="text-3xl font-bold tracking-tight">Security and Encryption</h1>
          <p className="mt-3 text-sm">Last updated December 24, 2026. This applies to the Lambrk Android app and website.</p>
          <p className="mt-4">
            What Lambrk does to protect your chats and account, and just as plainly, what it cannot do. See also our{" "}
            <Link className={linkClass} href="/lambrk/privacy-policy">
              Privacy Policy
            </Link>
            .
          </p>
        </header>
        <nav aria-label="Contents">
          <h2>Contents</h2>
          <ol className="list-decimal space-y-1 pl-5">
            {sections.map((section) => (
              <li key={section.id}>
                <a className={linkClass} href={`#${section.id}`}>
                  {section.title}
                </a>
              </li>
            ))}
          </ol>
        </nav>
        {sections.map((section, index) => (
          <section key={section.id} aria-labelledby={section.id}>
            <h2 id={section.id}>
              {index + 1}. {section.title}
            </h2>
            {section.content}
          </section>
        ))}
      </article>
    </main>
  );
}
