import Image from "next/image";
import Link from "next/link";
import { ArrowRight, BookOpen, Layers, Code2 } from "lucide-react";
import { codebooks, guides, topicGuides } from "../../../docs";
import type { Guide } from "../../../docs/types";

function GuideCards({ entries }: { entries: Guide[] }) {
  return (
    <div className="docs-card-grid">
      {entries.map((guide) => (
        <Link className="docs-card" key={guide.slug} href={`/docs/${guide.slug}`}>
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
              {guide.source ? "Explore the code" : "Read the guide"}
              <ArrowRight size={17} aria-hidden="true" />
            </span>
          </div>
        </Link>
      ))}
    </div>
  );
}

export default function DocsPage() {
  const sourceLines = codebooks.reduce((total, guide) => total + (guide.source?.lineCount ?? 0), 0);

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
          and DSA through original Java programs, explained code, manual traces,
          and the reasoning behind each approach.
        </p>
        <div className="docs-hero-meta">
          <span><Layers size={16} aria-hidden="true" /> {guides.length} guides & codebooks</span>
          <span><Code2 size={16} aria-hidden="true" /> {sourceLines.toLocaleString("en-IN")} source lines explained</span>
        </div>
      </section>
      <section aria-labelledby="guides-heading">
        <div className="docs-section-heading">
          <h2 id="guides-heading">Choose your starting point</h2>
          <p>Language, backend, frontend, and problem solving.</p>
        </div>
        <GuideCards entries={topicGuides} />
      </section>
      <section className="docs-codebook-section" aria-labelledby="codebooks-heading">
        <div className="docs-section-heading">
          <div>
            <p className="docs-eyebrow">Read the code. Understand the choices.</p>
            <h2 id="codebooks-heading">Coding & DSA codebooks</h2>
          </div>
          <Link href="/docs/dsa" className="docs-card-action">
            Start with worked examples <ArrowRight size={17} aria-hidden="true" />
          </Link>
        </div>
        <GuideCards entries={codebooks} />
      </section>
      <section className="docs-learning-path" aria-labelledby="learning-path-heading">
        <p className="docs-eyebrow">A suggested learning path</p>
        <h2 id="learning-path-heading">Learn the language, then practice the reasoning</h2>
        <p>
          Start with Java and the Two Sum walkthrough. Progress through windows,
          binary search, graphs, and dynamic programming. Use the assessment
          codebooks to practice input and output, and the framework guides to
          connect those language skills to real applications.
        </p>
        <Link href="/docs/dsa">
          Explore Coding & DSA <ArrowRight size={17} aria-hidden="true" />
        </Link>
      </section>
    </>
  );
}
