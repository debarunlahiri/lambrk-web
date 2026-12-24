import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Lambrk Privacy Policy | Lambrk",
  description:
    "Learn what the Lambrk app collects, how posts, messages, location, notifications and optional AI features use your information, and the choices you have.",
};

const linkClass = "font-medium underline underline-offset-4";
const listClass = "mt-3 list-disc space-y-1.5 pl-5";

export default function LambrkPrivacyPolicyPage() {
  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-8 sm:px-6 sm:py-14">
      <article className="rounded-2xl border border-border bg-card px-5 py-7 sm:px-10 sm:py-10">
        <header className="border-b border-border pb-7">
          <div className="flex items-center gap-2 text-sm font-semibold">
            <ShieldCheck aria-hidden="true" className="size-5" />
            Lambrk for Android
          </div>
          <h1 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
            Lambrk Privacy Policy
          </h1>
          <p className="mt-3 text-sm">
            Last updated <time dateTime="2026-12-19">December 19, 2026</time>
          </p>
          <p className="mt-4 leading-relaxed">
            This policy applies to the Lambrk Android app (com.lambrk.android)
            and the Lambrk service behind it. Lambrk lets you share posts,
            photos, videos and stories, join communities, and send messages. It
            explains what we collect, why, who we share it with, and the
            choices you have.
          </p>
        </header>

        <div className="mt-7 space-y-8 leading-relaxed [&_h2]:mb-2 [&_h2]:text-xl [&_h2]:font-semibold [&_p+p]:mt-3">
          <section aria-labelledby="summary">
            <h2 id="summary">Summary</h2>
            <ul className={listClass}>
              <li>
                You need an account with a verified email address. We store the
                content you create and the messages you send so the service can
                work.
              </li>
              <li>
                Camera, microphone, location and notifications are optional and
                used only for the feature you choose.
              </li>
              <li>
                Lambrk does not read your phone contacts, does not sell your
                personal information, and does not use advertising trackers.
              </li>
              <li>
                AI features are optional and each one can be turned off in
                Settings. When one is on, only the text it needs is sent to an
                AI service provider.
              </li>
              <li>
                Your data is stored on servers we run. Passwords are stored
                only as a one-way hash.
              </li>
            </ul>
          </section>

          <section aria-labelledby="collect">
            <h2 id="collect">Information we collect</h2>
            <p>
              <strong>Share links.</strong> When you share a link or open one,
              we record what it pointed to, where it was shared, the time and,
              if you are signed in, your account.
            </p>
            <p>
              <strong>Watch history.</strong> Which videos you watch, for how
              long and where you stopped, so they can resume and be
              recommended. Creators see totals only, never who watched.
            </p>
            <p>
              <strong>Stories and limits.</strong> Who you allow to see your
              stories, your close friends list, and accounts you restrict or
              block. Only you can see these lists, and people are not told
              they are on them. A report of an account is read by a moderator.
            </p>
            <p>
              <strong>Post views and audience totals.</strong> When you are
              signed in, we record which posts appeared on your screen, where
              in the app, and the country your phone reports. You can also
              choose to tell us your gender and region. Creators see only
              added-up totals of age, gender, country and region, shown once
              at least five people have seen their posts, and how many of
              their viewers follow them. They never see who viewed.
            </p>
            <p>
              <strong>Account details.</strong> Your username, email address,
              password (stored only as a hash), and optional display name,
              bio and profile photo. If you sign in with Google, we receive
              your name, email address and profile photo from Google through
              Firebase Authentication. We email you a six-digit code to verify
              your address. Sign-ups that are not verified within a day
              are deleted automatically.
            </p>
            <p>
              <strong>Content you create.</strong> Posts, captions, photos,
              videos, GIFs, stories, comments, votes, bookmarks, community
              memberships, who you follow, and your reports and feedback.
            </p>
            <p>
              <strong>Messages.</strong> One-to-one and group messages, photos,
              videos, GIFs, files, replies, reactions, and a location if you
              choose to send one. Messages are stored on our servers so they
              can be delivered and shown on your devices.
            </p>
            <p>
              <strong>Camera and microphone.</strong> Used inside the app only
              when you capture a story, photo or video. The app does not
              record in the background.
            </p>
            <p>
              <strong>Location.</strong> Used only when you share a location
              in a chat or search for a place. The app asks first, and you can
              refuse or turn it off in your phone settings. While a live
              location is being shared the app shows an ongoing notification.
              Place suggestions are looked up through Google.
            </p>
            <p>
              <strong>Device and usage details.</strong> Your IP address, a
              push notification token for your device, when you were last
              online, and server logs such as requests and errors. Your online
              status and last seen time can be seen by people you chat with.
            </p>
            <p>
              <strong>Links.</strong> When a message or post contains a web
              link, our server opens that link to create a preview with its
              title, description and picture.
            </p>
          </section>

          <section aria-labelledby="use">
            <h2 id="use">How we use it</h2>
            <ul className={listClass}>
              <li>To create your account, sign you in and keep it secure.</li>
              <li>
                To show your posts and profile to others, deliver messages, and
                send notifications you have not turned off.
              </li>
              <li>
                To show feeds, search results and suggestions, and to keep the
                service running and fix problems.
              </li>
              <li>
                To keep Lambrk safe: detect spam, scams and abuse, and review
                reports.
              </li>
              <li>To answer your questions and requests.</li>
            </ul>
          </section>

          <section aria-labelledby="ai">
            <h2 id="ai">AI features</h2>
            <p>
              AI features are optional. You can turn each one on or off in
              Settings, under AI features. When a feature is off, nothing for
              that feature is sent.
            </p>
            <ul className={listClass}>
              <li>
                <strong>Suggested replies.</strong> The text of a message you
                received, with a few earlier messages from that chat, is sent
                to an AI service to write short replies. You get 200 AI
                credits a month and each set of replies uses one. When they
                run out, or the feature is off, the app writes simple replies
                on your phone without AI.
              </li>
              <li>
                <strong>Post summaries.</strong> The text of a long post is
                sent when you tap Summarize.
              </li>
              <li>
                <strong>Chat catch-up.</strong> The unread messages from other
                people in a chat are sent when you tap “What did I miss?”.
              </li>
              <li>
                <strong>Smarter search and community suggestions.</strong> Text
                of public posts and communities, and what you type in search,
                is turned into a numeric representation so that results can
                match meaning. We keep these representations on our servers.
                Suggestions also use the posts you read, like and write.
              </li>
            </ul>
            <p>
              Lambrk does not use your content to train its own AI models. The
              AI service provider processes the text we send to return a
              result. Today that provider is Google (the Gemini API), and its
              own terms and privacy policy apply to that processing. If we
              change providers we will update this page.
            </p>
          </section>

          <section aria-labelledby="safety">
            <h2 id="safety">Safety and moderation</h2>
            <p>
              We use automatic checks and reports from people to find spam,
              scams, harassment and other content that breaks our rules. These
              checks look at text and at images in posts, comments, stories and
              messages, and some of that text and imagery may be analysed by
              the AI service described above. Nothing is removed
              automatically. Flagged items are reviewed by a person at Lambrk,
              who may remove content or restrict an account. Reports you make
              are kept so we can act on them. When you report a group, or report
              and block a person, the latest messages are sent for review, even
              from an encrypted chat, where your phone opens them first.
            </p>
          </section>

          <section aria-labelledby="sharing">
            <h2 id="sharing">Who can see your information</h2>
            <p>
              Public posts and your profile can be seen by other people using
              Lambrk. If you make your account private, only people you approve
              can follow you and see your posts. You can also hide your follower
              counts and lists and choose who can message you. Messages are
              visible to the people in that chat.
            </p>
          </section>

          <section aria-labelledby="messages-privacy">
            <h2 id="messages-privacy">Messages and encryption</h2>
            <p>Chats are end-to-end encrypted by default once every member’s app has set up a key. You can see and change this for each chat in Chat info.</p>
            <ul className={listClass}>
              <li>In an encrypted chat the words, photos, videos, files and shared locations are locked on your phone. Our servers pass them on but cannot read them.</li>
              <li>We can still see who is in a chat, who sent a message and when, its general kind (for example that it is a location), its size, reactions, and how long a live location lasts.</li>
              <li>A chat that is not encrypted, and any message sent before encryption began, can be read by our servers.</li>
              <li>Forwarding a message from an encrypted chat into one that is not encrypted makes that copy readable by our servers.</li>
              <li>Your private key stays on your phone. If you set a backup PIN, we keep a copy of the key locked with it, which we cannot open.</li>
              <li>Messages are encrypted with AES-256, and the key for each message is locked separately for every member using keys based on the P-256 standard.</li>
              <li>You can compare the security code in Chat info with the other person, ideally face to face, to check that no one else’s key is being used.</li>
              <li>Encryption does not yet provide forward secrecy: someone who obtained your private key could read earlier messages too. It has not been independently audited.</li>
              <li>To show a preview card for a link, the app sends that link to our server, even from an encrypted chat.</li>
            </ul>
          </section>

          <section aria-labelledby="on-your-phone">
            <h2 id="on-your-phone">What the app saves on your phone</h2>
            <ul className={listClass}>
              <li>So you can read without a connection, the app keeps your chat list, recent messages and attachments in its private storage. They are not included in phone backups.</li>
              <li>Encrypted messages and attachments are kept locked. Videos and documents you open may also be kept unlocked in the app’s temporary cache.</li>
              <li>Signing out deletes the saved chats of that account.</li>
            </ul>
          </section>

          <section aria-labelledby="location-privacy">
            <h2 id="location-privacy">Location and maps</h2>
            <p>You can send where you are once, or share it live for 15 minutes, 1 hour or 8 hours. You can stop a live share at any time.</p>
            <p>The app and website ask before using your location. A shared location is visible to everyone in that chat, and they may copy it or forward it as a fixed spot.</p>
            <p>The app draws shared locations with Google Maps. When a map is shown, on your phone or a recipient’s, Google receives the coordinates and your device’s IP address, even if the chat is encrypted. Google’s privacy policy applies to that.</p>
          </section>

          <section aria-labelledby="deletion">
            <h2 id="deletion">Deleting content and your account</h2>
            <ul className={listClass}>
              <li>Stories expire after 24 hours.</li>
              <li>You can delete your own posts and comments, and delete messages for yourself or for everyone.</li>
              <li>Deleting something cannot remove screenshots, downloads or forwarded copies that others have made.</li>
              <li>Sign-ups that never verify their email address are removed after a day.</li>
            </ul>
            <p>To delete your account, write to <a className="underline" href="mailto:contact@lambrk.com">contact@lambrk.com</a> from the email address on the account and say that you want it deleted. We may ask you to confirm that the account is yours.</p>
          </section>

          <section aria-labelledby="providers">
            <h2 id="providers">Service providers</h2>
            <p>We share information only with the services that run Lambrk:</p>
            <ul className={listClass}>
              <li>
                Amazon Web Services (Lightsail, India) to host our servers and
                database.
              </li>
              <li>
                Google Firebase for sign-in with Google and for push
                notifications.
              </li>
              <li>Google Places for place suggestions, and Google Maps to show shared locations.</li>
              <li>An email service to send verification codes.</li>
              <li>An AI service provider for the features described above.</li>
            </ul>
            <p>
              We may also disclose information if the law requires it or to
              protect people from harm. We do not sell your personal
              information.
            </p>
          </section>

          <section aria-labelledby="security">
            <h2 id="security">Security</h2>
            <p>
              Chats can be end-to-end encrypted: then only the people in the
              chat can read them. We keep their public keys and a history of
              encryption changes, including device model and IP address. The
              app also sends us crash reports with device and app details.
            </p>
            <p>
              Data is sent over encrypted connections. Passwords are stored as
              one-way hashes and sign-in sessions use short-lived tokens. No
              system is perfectly secure, so please choose a strong password
              and keep it private.
            </p>
          </section>

          <section aria-labelledby="choices">
            <h2 id="choices">Your choices and rights</h2>
            <ul className={listClass}>
              <li>
                Edit your profile, change your username, and delete your own
                posts, comments, stories and messages in the app.
              </li>
              <li>
                Set your account to private, hide follower lists, and block,
                mute or report other people.
              </li>
              <li>
                Turn off any AI feature in Settings, and turn off notifications,
                camera, microphone or location in your phone settings.
              </li>
              <li>
                To access, correct or delete your account and the data tied to
                it, email us at the address below and we will respond. Deleting
                an account is not yet available inside the app.
              </li>
            </ul>
            <p>
              Depending on where you live, you may also have legal rights
              regarding personal data, such as access, correction, deletion,
              or objection.
            </p>
          </section>

          <section aria-labelledby="retention">
            <h2 id="retention">How long we keep it</h2>
            <p>
              We keep your information while your account exists. When content
              or an account is deleted we remove it from the service, though
              copies may remain for a limited time in backups and logs. We may
              keep limited records where needed to handle abuse, resolve disputes or
              meet legal duties.
            </p>
          </section>

          <section aria-labelledby="children">
            <h2 id="children">Children</h2>
            <p>
              Lambrk is only for people aged 18 or over. We ask for your date
              of birth to check this. It is private and never shown on your
              profile. Accounts found to be under age are closed. If you
              believe a child has given us information, contact us and we will
              delete it. See our{" "}
              <Link className={linkClass} href="/lambrk/child-safety">
                Child Safety Standards
              </Link>
              .
            </p>
          </section>

          <section aria-labelledby="contact">
            <h2 id="contact">Contact</h2>
            <p>
              For privacy questions or requests about Lambrk, email us at{" "}
              <a className={linkClass} href="mailto:contact@lambrk.com">
                contact@lambrk.com
              </a>
              .
            </p>
          </section>

          <section aria-labelledby="updates">
            <h2 id="updates">Changes to this policy</h2>
            <p>
              If Lambrk’s data practices change, the revised policy will be
              published on this page with an updated date.
            </p>
          </section>
        </div>
      </article>
    </main>
  );
}
