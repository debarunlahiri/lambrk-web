import { TriangleAlert } from "lucide-react";
import type { GuideSection } from "../../../docs/types";
import { subtopicId } from "../../../docs/outline";
import DocsCode from "./DocsCode";

export default function ConceptReference({ section }: { section: GuideSection }) {
  if (!section.concepts?.length) return null;

  return (
    <div className="docs-concepts">
      {section.concepts.map((concept) => (
        <section
          className="docs-concept"
          id={subtopicId(section, concept.title)}
          key={concept.title}
        >
          <h3>{concept.title}</h3>
          {concept.paragraphs.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
          {concept.keyPoints && (
            <ul className="docs-concept-points">
              {concept.keyPoints.map((point) => (
                <li key={point}>{point}</li>
              ))}
            </ul>
          )}
          {concept.example && <DocsCode code={concept.example} />}
          {concept.pitfall && (
            <p className="docs-concept-pitfall">
              <TriangleAlert size={16} aria-hidden="true" />
              <span>{concept.pitfall}</span>
            </p>
          )}
        </section>
      ))}
    </div>
  );
}
