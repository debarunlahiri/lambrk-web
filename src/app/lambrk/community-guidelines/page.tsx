import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Lambrk Community Guidelines | Lambrk",
  description: "What is and is not allowed on Lambrk.",
};

const listClass = "mt-3 list-disc space-y-1.5 pl-5";

export default function CommunityGuidelinesPage() {
  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-8 sm:px-6 sm:py-14">
      <article className="space-y-8 rounded-2xl border border-border bg-card px-5 py-7 leading-relaxed sm:px-10 sm:py-10 [&_h2]:mb-2 [&_h2]:text-xl [&_h2]:font-semibold [&_p+p]:mt-3 [&_ul+p]:mt-3">
        <header>
          <h1 className="text-3xl font-bold tracking-tight">Community Guidelines</h1>
          <p className="mt-3 text-sm">Last updated December 19, 2026. These apply to the Lambrk Android app and website.</p>
          <p className="mt-4">Lambrk should be a place where people can share and talk without being harmed. These rules apply to everything on it: posts, comments, stories, LoopMix videos, profiles, usernames, communities, group chats and private messages.</p>
        </header>
        <nav aria-label="Contents">
          <h2>Contents</h2>
          <ol className="list-decimal space-y-1 pl-5">
          <li><a className="underline underline-offset-4" href="#treat-people-with-respect">Treat people with respect</a></li>
          <li><a className="underline underline-offset-4" href="#hate-is-not-allowed">Hate is not allowed</a></li>
          <li><a className="underline underline-offset-4" href="#violence-and-dangerous-acts">Violence and dangerous acts</a></li>
          <li><a className="underline underline-offset-4" href="#suicide-and-self-harm">Suicide and self-harm</a></li>
          <li><a className="underline underline-offset-4" href="#nudity-and-sexual-content">Nudity and sexual content</a></li>
          <li><a className="underline underline-offset-4" href="#children">Children</a></li>
          <li><a className="underline underline-offset-4" href="#privacy">Privacy</a></li>
          <li><a className="underline underline-offset-4" href="#honesty">Honesty</a></li>
          <li><a className="underline underline-offset-4" href="#spam-and-scams">Spam and scams</a></li>
          <li><a className="underline underline-offset-4" href="#illegal-goods-and-activities">Illegal goods and activities</a></li>
          <li><a className="underline underline-offset-4" href="#intellectual-property">Intellectual property</a></li>
          <li><a className="underline underline-offset-4" href="#communities-and-group-chats">Communities and group chats</a></li>
          <li><a className="underline underline-offset-4" href="#protecting-yourself">Protecting yourself</a></li>
          <li><a className="underline underline-offset-4" href="#reporting">Reporting</a></li>
          <li><a className="underline underline-offset-4" href="#what-happens-when-rules-are-broken">What happens when rules are broken</a></li>
          </ol>
        </nav>
        <section aria-labelledby="treat-people-with-respect">
          <h2 id="treat-people-with-respect">1. Treat people with respect</h2>
          <p>Disagreement is fine. Attacking people is not. Do not:</p>
          <ul className={listClass}>
            <li>Harass, bully, stalk or repeatedly contact someone who does not want it.</li>
            <li>Threaten anyone or wish harm on them.</li>
            <li>Organise or join pile-ons against a person or group.</li>
            <li>Mock victims of violence, abuse or tragedy.</li>
          </ul>
        </section>
        <section aria-labelledby="hate-is-not-allowed">
          <h2 id="hate-is-not-allowed">2. Hate is not allowed</h2>
          <p>Do not attack, demean or call for exclusion of people because of caste, race, ethnicity, nationality, religion, sex, gender identity, sexual orientation, disability or serious illness. This includes slurs, dehumanising comparisons and symbols of hate groups.</p>
        </section>
        <section aria-labelledby="violence-and-dangerous-acts">
          <h2 id="violence-and-dangerous-acts">3. Violence and dangerous acts</h2>
          <ul className={listClass}>
            <li>No threats, incitement or glorification of violence.</li>
            <li>No support for or recruitment to terrorist or violent groups.</li>
            <li>No gore or cruelty shared to shock, including cruelty to animals.</li>
            <li>No challenges or instructions likely to cause serious injury.</li>
            <li>No instructions for making weapons or explosives.</li>
          </ul>
        </section>
        <section aria-labelledby="suicide-and-self-harm">
          <h2 id="suicide-and-self-harm">4. Suicide and self-harm</h2>
          <p>You may talk about your own experiences and look for support. Do not encourage, instruct or glorify suicide, self-harm or eating disorders.</p>
          <p>If you or someone else is in immediate danger, call 112 or your local emergency number. In India, Tele-MANAS offers free mental health support on 14416.</p>
        </section>
        <section aria-labelledby="nudity-and-sexual-content">
          <h2 id="nudity-and-sexual-content">5. Nudity and sexual content</h2>
          <ul className={listClass}>
            <li>No pornography or sexually explicit content.</li>
            <li>No sexual or intimate images of anyone shared without their consent, including edited or AI-made ones.</li>
            <li>No unwanted sexual messages.</li>
            <li>No sexual services or solicitation.</li>
          </ul>
        </section>
        <section aria-labelledby="children">
          <h2 id="children">6. Children</h2>
          <p>Lambrk is for adults only. Anything that sexualises, exploits or endangers a child is removed and reported to the authorities. See our <Link className="underline" href="/lambrk/child-safety">Child Safety Standards</Link>.</p>
        </section>
        <section aria-labelledby="privacy">
          <h2 id="privacy">7. Privacy</h2>
          <ul className={listClass}>
            <li>Do not share someone’s address, phone number, identity documents, financial or health details without permission.</li>
            <li>Do not publish private messages or screenshots to embarrass or endanger someone.</li>
            <li>Do not record or photograph people where they expect privacy.</li>
            <li>Do not use a shared location to follow or turn up on someone who has not invited you.</li>
          </ul>
        </section>
        <section aria-labelledby="honesty">
          <h2 id="honesty">8. Honesty</h2>
          <ul className={listClass}>
            <li>Do not impersonate a person, brand or organisation. Parody and fan accounts must say clearly what they are.</li>
            <li>Do not share altered or AI-made media that could mislead people about real events or real people without saying so.</li>
            <li>Do not spread false information likely to cause real harm, for example about health, safety or elections.</li>
          </ul>
        </section>
        <section aria-labelledby="spam-and-scams">
          <h2 id="spam-and-scams">9. Spam and scams</h2>
          <ul className={listClass}>
            <li>Do not send the same message or link again and again, or to many chats at once.</li>
            <li>No fake giveaways, investment schemes, phishing or job scams.</li>
            <li>Never ask people for passwords, one-time codes, bank details or money under false pretences.</li>
            <li>Do not buy, sell or trade votes, followers or accounts.</li>
          </ul>
        </section>
        <section aria-labelledby="illegal-goods-and-activities">
          <h2 id="illegal-goods-and-activities">10. Illegal goods and activities</h2>
          <p>Do not offer or arrange the sale of drugs, weapons, wildlife, stolen goods, forged documents or anything else the law forbids, and do not use Lambrk for gambling or fraud.</p>
        </section>
        <section aria-labelledby="intellectual-property">
          <h2 id="intellectual-property">11. Intellectual property</h2>
          <p>Share only what you made or are allowed to share. Do not upload other people’s films, music, photos or writing without permission.</p>
        </section>
        <section aria-labelledby="communities-and-group-chats">
          <h2 id="communities-and-group-chats">12. Communities and group chats</h2>
          <p>A community or group may set stricter rules of its own, but never looser ones. Those who run it should deal with rule breaking and not encourage it. A community’s creator can ban members.</p>
        </section>
        <section aria-labelledby="protecting-yourself">
          <h2 id="protecting-yourself">13. Protecting yourself</h2>
          <p>You do not have to put up with someone. You can:</p>
          <ul className={listClass}>
            <li>Block, mute or restrict an account.</li>
            <li>Make your account private and approve who follows you.</li>
            <li>Choose who can message you.</li>
            <li>Leave a group chat or community.</li>
            <li>Delete messages for yourself and remove your own posts.</li>
          </ul>
        </section>
        <section aria-labelledby="reporting">
          <h2 id="reporting">14. Reporting</h2>
          <p>Use Report on a post or chat. For a concern about a child you can also use Settings, then Report a child safety concern. You can write to <a className="underline" href="mailto:contact@lambrk.com">contact@lambrk.com</a> with links or screenshots.</p>
          <p>Our servers cannot read encrypted chats. If you report one for child safety from the app, its latest messages are sent to us with your report. Please do not file false or malicious reports.</p>
        </section>
        <section aria-labelledby="what-happens-when-rules-are-broken">
          <h2 id="what-happens-when-rules-are-broken">15. What happens when rules are broken</h2>
          <p>Flagged content is reviewed by a person. Depending on how serious it is, we may remove it, limit the account, or suspend or close it. Severe violations lead to closure without warning, and offences may be reported to the police.</p>
          <p>If you believe a decision was wrong, write to <a className="underline" href="mailto:contact@lambrk.com">contact@lambrk.com</a> with your username and the details.</p>
        </section>
      </article>
    </main>
  );
}
