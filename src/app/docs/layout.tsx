import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, BookOpen } from "lucide-react";
import { codebooks, topicGuides } from "../../../docs";
import "./docs.css";

export const metadata: Metadata = {
  title: {
    default: "Developer docs | Lambrk",
    template: "%s | Lambrk Docs",
  },
  description:
    "Detailed Java, Spring Boot, React, and Angular guides, plus explained DSA programs, dry runs, complexity, and coding assessments.",
};

export default function DocsLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="docs-site">
      <a className="docs-skip" href="#docs-content">
        Skip to content
      </a>
      <header className="docs-header">
        <div className="docs-header-inner">
          <Link className="docs-brand" href="/docs" aria-label="Lambrk Docs home">
            <Image src="/lambrk.png" alt="" width={32} height={32} />
            <span>
              lambrk <span className="docs-brand-label">/ docs</span>
            </span>
          </Link>
          <Link className="docs-home-link" href="/">
            Back to Lambrk <ArrowUpRight size={16} aria-hidden="true" />
          </Link>
        </div>
      </header>
      <div className="docs-shell">
        <aside className="docs-sidebar">
          <Link className="docs-overview-link" href="/docs">
            <BookOpen size={18} aria-hidden="true" /> All guides
          </Link>
          <p className="docs-nav-label">Explore the stack</p>
          <nav aria-label="Documentation topics">
            {topicGuides.map((guide) => (
              <Link key={guide.slug} href={`/docs/${guide.slug}`}>
                <span>{guide.title}</span>
                <small>{guide.category}</small>
              </Link>
            ))}
          </nav>
          <p className="docs-nav-label">Coding & DSA codebooks</p>
          <nav aria-label="Coding and DSA codebooks">
            {codebooks.map((guide) => (
              <Link key={guide.slug} href={`/docs/${guide.slug}`}>
                <span>{guide.title}</span>
                <small>{guide.sections.length} explained sections</small>
              </Link>
            ))}
          </nav>
          <p className="docs-sidebar-note">
            Start with the foundations. Follow the examples. Build something of your own.
          </p>
        </aside>
        <main id="docs-content" className="docs-main" tabIndex={-1}>
          {children}
        </main>
      </div>
      <footer className="docs-footer">
        <span>Lambrk Docs</span>
        <span>Learn the concepts. Put them into practice.</span>
      </footer>
    </div>
  );
}
