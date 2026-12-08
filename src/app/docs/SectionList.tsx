import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { GuideSection } from "../../../docs/types";
import DocsCode from "./DocsCode";
import SectionDetails from "./SectionDetails";
import ApproachNotes from "./ApproachNotes";
import WorkedExamples from "./WorkedExamples";
import ConceptReference from "./ConceptReference";

type Props = { sections: GuideSection[]; appended?: boolean };

export default function SectionList({ sections, appended = false }: Props) {
  // A section carried over from the previous batch needs no second heading.
  const continues = (section: GuideSection, index: number) =>
    appended && index === 0 && section.title.endsWith("(continued)");

  return (
    <>
      {sections.map((section, index) => (
        <section
          className="docs-article-section"
          id={continues(section, index) ? undefined : section.id}
          key={section.id}
        >
          {!continues(section, index) && <h2>{section.title}</h2>}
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
          {section.links && (
            <div className="docs-chapter-links">
              {section.links.map((link) => (
                <Link href={link.href} key={link.href}>
                  <span>
                    <strong>{link.title}</strong>
                    {link.description && <small>{link.description}</small>}
                  </span>
                  <ArrowRight size={18} aria-hidden="true" />
                </Link>
              ))}
            </div>
          )}
          <ConceptReference section={section} />
          <ApproachNotes section={section} />
          {section.code && !section.approach && <DocsCode code={section.code} />}
          <SectionDetails section={section} />
          <WorkedExamples section={section} />
        </section>
      ))}
    </>
  );
}
