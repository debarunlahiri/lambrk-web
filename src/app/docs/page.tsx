import Image from "next/image";
import Link from "next/link";
import { ArrowRight, BookOpen, Layers, Code2 } from "lucide-react";
import { guides } from "../../../docs";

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
          <span>Build with confidence.</span>
        </h1>
        <p className="docs-lead">
          Practical, illustrated guides to Java, Spring Boot, React, and Angular.
          Go from core concepts to code you can explore and extend.
        </p>
        <div className="docs-hero-meta">
          <span>
            <Layers size={16} aria-hidden="true" /> 4 focused guides
          </span>
          <span>
            <Code2 size={16} aria-hidden="true" /> Code examples & exercises
          </span>
        </div>
      </section>
      <section aria-labelledby="guides-heading">
        <div className="docs-section-heading">
          <h2 id="guides-heading">Choose your starting point</h2>
          <p>Language, backend, and frontend.</p>
        </div>
        <div className="docs-card-grid">
          {guides.map((guide) => (
            <Link className="docs-card" key={guide.slug} href={`/docs/${guide.slug}`}>
              <Image
                src={`/docs/${guide.slug}.svg`}
                alt={guide.imageAlt}
                width={930}
                height={300}
              />
              <div className="docs-card-body">
                <p className="docs-eyebrow">{guide.category}</p>
                <h3>{guide.title}</h3>
                <p>{guide.description}</p>
                <span className="docs-card-action">
                  Read the guide <ArrowRight size={17} aria-hidden="true" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>
      <section className="docs-learning-path" aria-labelledby="learning-path-heading">
        <p className="docs-eyebrow">A suggested learning path</p>
        <h2 id="learning-path-heading">From a Java model to a web interface</h2>
        <p>
          Begin with Java to model your data, then use Spring Boot to expose it
          through an API. Choose React or Angular to build the interface. The
          reading-list examples give you a shared idea to develop across the stack.
        </p>
        <Link href="/docs/java">
          Start with Java <ArrowRight size={17} aria-hidden="true" />
        </Link>
      </section>
    </>
  );
}
