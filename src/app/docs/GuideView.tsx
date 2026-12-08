import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, ExternalLink, Info, ChevronDown } from "lucide-react";
import { guides, roadmapChapters, javaChapterSlugs } from "../../../docs";
import OutlineNav from "./OutlineNav";
import SectionList from "./SectionList";
import InfiniteSections from "./InfiniteSections";
import { buildOutline } from "../../../docs/outline";
import { paginate, pageHref } from "../../../docs/paginate";

export default function GuideView({ slug, page = 1 }: { slug: string; page?: number }) {
  const guide = guides.find((entry) => entry.slug === slug);

  if (!guide) {
    notFound();
  }

  const pages = paginate(guide);
  const sections = pages[page - 1];
  if (!sections) {
    notFound();
  }
  const path = pageHref(guide.slug, page);

  const nextGuide = guides[(guides.indexOf(guide) + 1) % guides.length];
  const outline = buildOutline(guide, () => undefined);
  const conceptCount = guide.sections.reduce((n, x) => n + (x.concepts?.length ?? 0), 0);
  const exampleCount = guide.sections.reduce((n, x) => n + (x.examples?.length ?? 0), 0);
  const isRoadmapChapter = roadmapChapters.some((chapter) => chapter.slug === slug);
  const parent = javaChapterSlugs.has(slug)
    ? { href: "/docs/java", label: "Java" }
    : { href: "/docs/spring-boot", label: "Spring Boot" };

  return (
    <div className="docs-chapter">
    <article className="docs-article">
      <Link
        className="docs-back"
        href={isRoadmapChapter ? parent.href : "/docs"}
      >
        <ArrowLeft size={16} aria-hidden="true" />
        {isRoadmapChapter ? `${parent.label} guide` : "All guides"}
      </Link>
      <header className="docs-article-header">
        <p className="docs-eyebrow">{guide.category}</p>
        <h1>{guide.title}</h1>
        <p className="docs-lead">{guide.description}</p>
        <dl className="docs-facts">
          <div><dt>Sections</dt><dd>{guide.sections.length}</dd></div>
          {conceptCount > 0 && <div><dt>Concepts</dt><dd>{conceptCount}</dd></div>}
          {exampleCount > 0 && <div><dt>Worked examples</dt><dd>{exampleCount}</dd></div>}
          <div><dt>References</dt><dd>{guide.resources.length}</dd></div>
        </dl>
      </header>
      <div className="docs-intro">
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
      </div>
      <details className="docs-toc">
        <summary>
          <span>On this page</span>
          <ChevronDown size={16} aria-hidden="true" />
        </summary>
        <nav aria-label="On this page">
          <OutlineNav items={outline} base={path} />
        </nav>
      </details>
      {page > 1 && (
        <Link className="docs-back" href={pageHref(guide.slug, page - 1)}>
          Show earlier items
        </Link>
      )}
      <InfiniteSections key={path} slug={guide.slug} page={page} total={pages.length}>
        <SectionList sections={sections} />
      </InfiniteSections>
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
    <aside className="docs-rail" aria-label="On this page">
      <p>On this page</p>
      <nav>
        <OutlineNav items={outline} base={path} />
      </nav>
    </aside>
    </div>
  );
}
