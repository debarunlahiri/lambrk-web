import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Lambrk Terms of Use | Lambrk",
  description: "The terms for using Lambrk.",
};

const listClass = "mt-3 list-disc space-y-1.5 pl-5";

export default function TermsPage() {
  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-8 sm:px-6 sm:py-14">
      <article className="space-y-8 rounded-2xl border border-border bg-card px-5 py-7 leading-relaxed sm:px-10 sm:py-10 [&_h2]:mb-2 [&_h2]:text-xl [&_h2]:font-semibold [&_p+p]:mt-3 [&_ul+p]:mt-3">
        <header>
          <h1 className="text-3xl font-bold tracking-tight">Terms of Use</h1>
          <p className="mt-3 text-sm">Last updated December 19, 2026. These apply to the Lambrk Android app and website.</p>
          <p className="mt-4">These terms are the agreement between you and Lambrk. Please read them before you use the service. They explain what you can expect from us and what we expect from you.</p>
        </header>
        <nav aria-label="Contents">
          <h2>Contents</h2>
          <ol className="list-decimal space-y-1 pl-5">
          <li><a className="underline underline-offset-4" href="#agreeing-to-these-terms">Agreeing to these terms</a></li>
          <li><a className="underline underline-offset-4" href="#what-lambrk-offers">What Lambrk offers</a></li>
          <li><a className="underline underline-offset-4" href="#who-can-use-lambrk">Who can use Lambrk</a></li>
          <li><a className="underline underline-offset-4" href="#your-account">Your account</a></li>
          <li><a className="underline underline-offset-4" href="#your-content">Your content</a></li>
          <li><a className="underline underline-offset-4" href="#acceptable-use">Acceptable use</a></li>
          <li><a className="underline underline-offset-4" href="#communities-and-group-chats">Communities and group chats</a></li>
          <li><a className="underline underline-offset-4" href="#messages-encryption-and-location">Messages, encryption and location</a></li>
          <li><a className="underline underline-offset-4" href="#ai-features">AI features</a></li>
          <li><a className="underline underline-offset-4" href="#moderation-and-enforcement">Moderation and enforcement</a></li>
          <li><a className="underline underline-offset-4" href="#lambrk-s-property">Lambrk’s property</a></li>
          <li><a className="underline underline-offset-4" href="#other-services">Other services</a></li>
          <li><a className="underline underline-offset-4" href="#ending-your-use">Ending your use</a></li>
          <li><a className="underline underline-offset-4" href="#the-service-and-our-responsibility">The service and our responsibility</a></li>
          <li><a className="underline underline-offset-4" href="#changes-to-these-terms">Changes to these terms</a></li>
          <li><a className="underline underline-offset-4" href="#contact">Contact</a></li>
          </ol>
        </nav>
        <section aria-labelledby="agreeing-to-these-terms">
          <h2 id="agreeing-to-these-terms">1. Agreeing to these terms</h2>
          <p>By creating an account or using Lambrk you agree to these terms, the <Link className="underline" href="/lambrk/privacy-policy">Privacy Policy</Link>, the <Link className="underline" href="/lambrk/community-guidelines">Community Guidelines</Link> and the <Link className="underline" href="/lambrk/child-safety">Child Safety Standards</Link>. If you do not agree with any of them, do not use Lambrk.</p>
        </section>
        <section aria-labelledby="what-lambrk-offers">
          <h2 id="what-lambrk-offers">2. What Lambrk offers</h2>
          <p>Lambrk is a social service where you can:</p>
          <ul className={listClass}>
            <li>Publish posts with text, photos, videos and links, including short LoopMix videos and stories.</li>
            <li>Comment, vote, bookmark, share and follow other people.</li>
            <li>Create and join communities.</li>
            <li>Send one-to-one and group messages, files and your location.</li>
            <li>Use optional AI features such as suggested replies and summaries.</li>
          </ul>
          <p>Some features are only in the Android app, and some may be added, changed or withdrawn over time.</p>
        </section>
        <section aria-labelledby="who-can-use-lambrk">
          <h2 id="who-can-use-lambrk">3. Who can use Lambrk</h2>
          <p>You must be at least 18 years old. When you sign up you must give your true date of birth. You can correct a mistake for 30 days after first adding it; after that it is fixed, and you need to contact us if it is wrong.</p>
          <p>An account that gives an age under 18 is closed at once.</p>
          <p>You may not use Lambrk if we have previously closed your account for breaking these terms, or if the law where you live does not allow you to use it.</p>
        </section>
        <section aria-labelledby="your-account">
          <h2 id="your-account">4. Your account</h2>
          <p>You need an email address that you can verify, or a Google account. You agree to:</p>
          <ul className={listClass}>
            <li>Give accurate information and keep it up to date.</li>
            <li>Keep your password, recovery token and encryption PIN secret and safe.</li>
            <li>Not sell, rent or hand over your account or username.</li>
            <li>Tell us promptly if you believe someone else is using your account.</li>
          </ul>
          <p>You are responsible for what is done through your account. Usernames that impersonate others, or are held only to stop others using them, may be taken back.</p>
        </section>
        <section aria-labelledby="your-content">
          <h2 id="your-content">5. Your content</h2>
          <p>What you create stays yours. So that the service can work, you give us permission to store, copy, resize, convert, show and deliver your content to the people you have chosen to share it with. This permission is free of charge, applies worldwide and lasts while the content is on Lambrk, plus the limited time it takes to remove it from backups.</p>
          <p>You promise that:</p>
          <ul className={listClass}>
            <li>You made the content or have the right to share it.</li>
            <li>It does not break the law or anyone’s rights, including copyright, trademark and privacy.</li>
            <li>The people shown in it have agreed where their agreement is needed.</li>
          </ul>
          <p>Other people may see, save or share what you post publicly. Removing it from Lambrk cannot remove copies they have already made.</p>
        </section>
        <section aria-labelledby="acceptable-use">
          <h2 id="acceptable-use">6. Acceptable use</h2>
          <p>Follow the <Link className="underline" href="/lambrk/community-guidelines">Community Guidelines</Link>. You also must not:</p>
          <ul className={listClass}>
            <li>Break any law, or help someone else to.</li>
            <li>Send spam, run scams or post misleading promotions.</li>
            <li>Collect information about other people without their permission.</li>
            <li>Use bots, scrapers or automated tools to create accounts, post, vote or gather data.</li>
            <li>Manipulate votes, follower counts, karma or recommendations.</li>
            <li>Spread malware, attack or overload the service, or try to get into accounts, systems or data that are not yours.</li>
            <li>Get around a block, a ban or any other limit we or another person has put in place.</li>
          </ul>
        </section>
        <section aria-labelledby="communities-and-group-chats">
          <h2 id="communities-and-group-chats">7. Communities and group chats</h2>
          <p>A community’s creator can ban people from that community. Group chats have administrators who manage members, and members can vote to remove a group’s creator.</p>
          <p>Creators and administrators are responsible for running their spaces within these terms. They do not act for Lambrk, and they cannot allow anything these terms forbid.</p>
        </section>
        <section aria-labelledby="messages-encryption-and-location">
          <h2 id="messages-encryption-and-location">8. Messages, encryption and location</h2>
          <p>Chats can be end-to-end encrypted. When a chat is encrypted only the phones of its members can read it, and the website cannot show it.</p>
          <p>If you lose your encryption key and have no PIN backup, your encrypted messages cannot be recovered, by you or by us.</p>
          <p>Share your location only with people you trust. A live location keeps updating until its time runs out or you stop it. Maps are provided by Google and Google’s terms apply to them.</p>
        </section>
        <section aria-labelledby="ai-features">
          <h2 id="ai-features">9. AI features</h2>
          <p>AI features are optional. Their results can be wrong, incomplete or unsuitable, so check them before you rely on them or send them. You are responsible for anything you choose to send. Some features have a monthly usage limit.</p>
        </section>
        <section aria-labelledby="moderation-and-enforcement">
          <h2 id="moderation-and-enforcement">10. Moderation and enforcement</h2>
          <p>We use automatic checks and reports from people to find content that breaks our rules. If something does, we may:</p>
          <ul className={listClass}>
            <li>Remove or hide the content.</li>
            <li>Limit features of an account.</li>
            <li>Suspend or permanently close an account.</li>
            <li>Keep records and report offences to the police or other authorities.</li>
          </ul>
          <p>What we do depends on how serious the matter is and whether it has happened before. Serious harm, especially to a child, leads to immediate action. If you think we made a mistake, write to <a className="underline" href="mailto:contact@lambrk.com">contact@lambrk.com</a> with your username and what happened.</p>
        </section>
        <section aria-labelledby="lambrk-s-property">
          <h2 id="lambrk-s-property">11. Lambrk’s property</h2>
          <p>The Lambrk name, design and software belong to Lambrk or those who license them to us. You may use the service as these terms allow. You may not copy, sell or reverse engineer it except where the law expressly permits.</p>
        </section>
        <section aria-labelledby="other-services">
          <h2 id="other-services">12. Other services</h2>
          <p>Lambrk links to other sites and relies on services run by others, such as Google sign-in and maps. We do not control them and are not responsible for what they do.</p>
        </section>
        <section aria-labelledby="ending-your-use">
          <h2 id="ending-your-use">13. Ending your use</h2>
          <p>You can stop using Lambrk at any time. To have your account and its data deleted, write to <a className="underline" href="mailto:contact@lambrk.com">contact@lambrk.com</a> from the email address on the account.</p>
          <p>We may close or limit an account that breaks these terms or the law, or that puts others at risk. Terms that by their nature should continue, such as those about content already shared and responsibility for past actions, stay in force.</p>
        </section>
        <section aria-labelledby="the-service-and-our-responsibility">
          <h2 id="the-service-and-our-responsibility">14. The service and our responsibility</h2>
          <p>Lambrk is provided as it is and as available. We do not promise that it will always work, be free of errors, or keep your content for ever. Keep your own copies of anything important.</p>
          <p>Content is posted by the people who use Lambrk. We do not endorse it and cannot check all of it before it appears.</p>
          <p>As far as the law allows, we are not liable for indirect losses, lost data or lost profit arising from your use of Lambrk. Nothing here removes a right or a protection that the law says cannot be removed.</p>
        </section>
        <section aria-labelledby="changes-to-these-terms">
          <h2 id="changes-to-these-terms">15. Changes to these terms</h2>
          <p>We may update these terms as Lambrk changes. The new version will be on this page with a new date. If you keep using Lambrk after it takes effect, you accept it.</p>
        </section>
        <section aria-labelledby="contact">
          <h2 id="contact">16. Contact</h2>
          <p>Questions about these terms can be sent to <a className="underline" href="mailto:contact@lambrk.com">contact@lambrk.com</a>.</p>
        </section>
      </article>
    </main>
  );
}
