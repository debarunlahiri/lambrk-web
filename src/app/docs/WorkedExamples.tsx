import { FlaskConical } from "lucide-react";
import type { GuideSection } from "../../../docs/types";
import DocsCode from "./DocsCode";
import { subtopicId } from "../../../docs/outline";

export default function WorkedExamples({ section }: { section: GuideSection }) {
  if (!section.examples?.length) {
    return null;
  }

  return section.examples.map((example) => (
    <div className="docs-worked-example" id={subtopicId(section, example.title)} key={example.title}>
      <header>
        <p className="docs-eyebrow">
          <FlaskConical size={16} aria-hidden="true" /> Worked example
        </p>
        <h3>{example.title}</h3>
        <p>{example.description}</p>
      </header>
      {example.files.map((file) => (
        <DocsCode code={file} key={file.filename} />
      ))}
      <div className="docs-example-result">
        <h4>Expected behavior</h4>
        <p>{example.result}</p>
      </div>
      <div className="docs-example-discussion">
        <h4>How the example works</h4>
        {example.discussion.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
      </div>
    </div>
  ));
}
