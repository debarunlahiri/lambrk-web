import Image from "next/image";
import Link from "next/link";
import { ArrowRight, BookOpen, Layers, } from "lucide-react";
import { guides, topicGuides } from "../../../docs";
import type { Guide } from "../../../docs/types";
import TopicSubtopics from "./TopicSubtopics";

function GuideCards({
  entries,
  showSubtopics = false,
}: {
  entries: Guide[];
  showSubtopics?: boolean;
}) {
  return (
    <div className="docs-card-grid">
      {entries.map((guide) => (
        <article className="docs-card" key={guide.slug}>
          <Link className="docs-card-link" href={`/docs/${guide.slug}`}>
            <Image
              src={guide.image ?? `/docs/${guide.slug}.svg`}
              alt={guide.imageAlt}
              width={930}
              height={300}
            />
            <div className="docs-card-body">
              <p className="docs-eyebrow">{guide.category}</p>
              <h3>{guide.title}</h3>
              <p>{guide.description}</p>
              <span className="docs-card-action">
                Read the guide
                <ArrowRight size={17} aria-hidden="true" />
              </span>
            </div>
          </Link>
          {showSubtopics && <TopicSubtopics guide={guide} />}
        </article>
      ))}
    </div>
  );
}

export default function DocsPage() {
  return (
    <>
      <section className="docs-hero">
        <p className="docs-eyebrow">
          <BookOpen size={16} aria-hidden="true" /> The developer library
        </p>
        <h1>
          Understand the stack.
          <br />
          <span>Learn to solve problems.</span>
        </h1>
        <p className="docs-lead">
          Detailed guides to Java, Spring Boot, React, and Angular. Explore coding
          and DSA through Java programs, explained code, manual traces,
          and the reasoning behind each approach.
        </p>
        <div className="docs-hero-meta">
          <span><Layers size={16} aria-hidden="true" /> {guides.length} guides</span>
        </div>
      </section>
      <section aria-labelledby="guides-heading">
        <div className="docs-section-heading">
          <h2 id="guides-heading">Choose your starting point</h2>
          <p>Language, backend, frontend, and problem solving.</p>
        </div>
        <GuideCards entries={topicGuides} showSubtopics />
      </section>
      <section className="docs-learning-path" aria-labelledby="learning-path-heading">
        <p className="docs-eyebrow">A suggested learning path</p>
        <h2 id="learning-path-heading">Learn the language, then practice the reasoning</h2>
        <p>
          Start with Java and the Two Sum walkthrough. Progress through windows,
          binary search, graphs, and dynamic programming. Use the framework guides to
          connect those language skills to real applications.
        </p>
        <Link href="/docs/dsa">
          Explore Coding & DSA <ArrowRight size={17} aria-hidden="true" />
        </Link>
      </section>
    </>
  );
}
