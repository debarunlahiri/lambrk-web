import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, ExternalLink, Info } from "lucide-react";
import { guides } from "../../../../docs";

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
          src={`/docs/${guide.slug}.svg`}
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
      <nav className="docs-toc" aria-label="On this page">
        <h2>On this page</h2>
        <ol>
          {guide.sections.map((section) => (
            <li key={section.id}>
              <a href={`#${section.id}`}>{section.title}</a>
            </li>
          ))}
        </ol>
      </nav>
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
          {section.code && (
            <div className="docs-code-block">
              <div className="docs-code-label">
                <span>{section.code.filename}</span>
                <span>{section.code.language}</span>
              </div>
              <pre
                tabIndex={0}
                aria-label={`${section.code.language} example: ${section.code.filename}`}
              >
                <code>{section.code.value}</code>
              </pre>
            </div>
          )}
        </section>
      ))}
      <section className="docs-resources" aria-labelledby="resources-heading">
        <h2 id="resources-heading">Continue with the official documentation</h2>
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
