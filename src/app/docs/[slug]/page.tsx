import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, ExternalLink, Info, Download, ChevronDown } from "lucide-react";
import { guides } from "../../../../docs";
import DocsCode from "../DocsCode";
import SectionDetails from "../SectionDetails";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return guides.map((guide) => ({ slug: guide.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const guide = guides.find((entry) => entry.slug === slug);

  if (!guide) {
    return { title: "Guide not found" };
  }

  return { title: guide.title, description: guide.description };
}

export default async function GuidePage({ params }: Props) {
  const { slug } = await params;
  const guide = guides.find((entry) => entry.slug === slug);

  if (!guide) {
    notFound();
  }

  const nextGuide = guides[(guides.indexOf(guide) + 1) % guides.length];

  return (
    <article className="docs-article">
      <Link className="docs-back" href="/docs">
        <ArrowLeft size={16} aria-hidden="true" /> All guides
      </Link>
      <header className="docs-article-header">
        <p className="docs-eyebrow">{guide.category}</p>
        <h1>{guide.title}</h1>
        <p className="docs-lead">{guide.description}</p>
      </header>
      <figure className="docs-figure">
        <Image
          src={guide.image ?? `/docs/${guide.slug}.svg`}
          alt={guide.imageAlt}
          width={930}
          height={300}
          priority
        />
        <figcaption>{guide.caption}</figcaption>
      </figure>
      <div className="docs-prerequisites">
        <Info size={20} aria-hidden="true" />
        <div>
          <strong>Before you begin</strong>
          <p>{guide.prerequisites}</p>
        </div>
      </div>
      {guide.source && (
        <div className="docs-source-panel">
          <div>
            <strong>{guide.source.filename}</strong>
            <p>
              {guide.source.lineCount.toLocaleString("en-IN")} original source lines,
              organized into {guide.sections.length} sections. Excerpts retain shared
              dependencies; use the complete file for all imports and helpers.
              Author notes describe the algorithm; line notes explain individual
              operations. Expected results are based on source reading.
            </p>
          </div>
          <a href={guide.source.downloadHref} download>
            <Download size={17} aria-hidden="true" /> Download Java source
          </a>
        </div>
      )}
      {guide.relatedGuides && (
        <section className="docs-codebook-links" aria-labelledby="codebooks-heading">
          <h2 id="codebooks-heading">Explore the complete codebooks</h2>
          <p>All six Java files, with author notes and numbered code explanations.</p>
          <div>
            {guide.relatedGuides.map((slug) => {
              const related = guides.find((entry) => entry.slug === slug);
              if (!related) return null;

              return (
                <Link href={`/docs/${related.slug}`} key={related.slug}>
                  <span>{related.title}</span>
                  <ArrowRight size={16} aria-hidden="true" />
                </Link>
              );
            })}
          </div>
        </section>
      )}
      <details className="docs-toc" open={!guide.source}>
        <summary>
          <span>On this page · {guide.sections.length} sections</span>
          <ChevronDown size={16} aria-hidden="true" />
        </summary>
        <nav aria-label="On this page">
          <ol>
            {guide.sections.map((section) => (
              <li key={section.id}>
                <a href={`#${section.id}`}>{section.title}</a>
              </li>
            ))}
          </ol>
        </nav>
      </details>
      {guide.sections.map((section) => (
        <section className="docs-article-section" id={section.id} key={section.id}>
          <h2>{section.title}</h2>
          {section.paragraphs.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
          {section.bullets && (
            <ul>
              {section.bullets.map((bullet) => (
                <li key={bullet}>{bullet}</li>
              ))}
            </ul>
          )}
          {section.notes && section.notes.length > 0 && (
            <details className="docs-author-notes" open>
              <summary>Problem, approach & author notes</summary>
              {section.notes.map((note, index) => <p key={index}>{note}</p>)}
            </details>
          )}
          {section.code && <DocsCode code={section.code} collapsed={Boolean(guide.source)} />}
          <SectionDetails section={section} />
        </section>
      ))}
      <section className="docs-resources" aria-labelledby="resources-heading">
        <h2 id="resources-heading">Reference documentation</h2>
        <p>Explore the complete APIs and version-specific setup instructions.</p>
        <ul>
          {guide.resources.map((resource) => (
            <li key={resource.href}>
              <a href={resource.href} target="_blank" rel="noopener noreferrer">
                {resource.title}
                <ExternalLink size={15} aria-hidden="true" />
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            </li>
          ))}
        </ul>
      </section>
      <Link className="docs-next" href={`/docs/${nextGuide.slug}`}>
        <span>
          <small>Explore another guide</small>
          <strong>{nextGuide.title}</strong>
        </span>
        <ArrowRight size={22} aria-hidden="true" />
      </Link>
    </article>
  );
}
