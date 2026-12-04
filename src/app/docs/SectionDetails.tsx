import { ChevronDown, ListOrdered } from "lucide-react";
import type { GuideSection } from "../../../docs/types";

export default function SectionDetails({ section }: { section: GuideSection }) {
  return (
    <>
      {section.dryRun && (
        <div className="docs-dry-run">
          <h3>Dry run</h3>
          <p>A manual trace derived from the code.</p>
          <div className="docs-table-scroll" tabIndex={0} role="region" aria-label={`${section.title} dry run`}>
            <table>
              <caption className="sr-only">{section.title}: manual trace</caption>
              <thead>
                <tr>
                  {section.dryRun.columns.map((column) => (
                    <th scope="col" key={column}>{column}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {section.dryRun.rows.map((row, index) => (
                  <tr key={index}>
                    {row.map((cell, cellIndex) => <td key={cellIndex}>{cell}</td>)}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
      {section.complexity && (
        <div className="docs-complexity">
          <h3>Complexity</h3>
          <dl>
            <div><dt>Time</dt><dd>{section.complexity.time}</dd></div>
            <div><dt>Space</dt><dd>{section.complexity.space}</dd></div>
          </dl>
          {section.complexity.note && <p>{section.complexity.note}</p>}
        </div>
      )}
      {section.walkthrough && section.walkthrough.length > 0 && (
        <details className="docs-walkthrough">
          <summary>
            <span><ListOrdered size={18} aria-hidden="true" /> Explain the code</span>
            <span className="docs-disclosure-label">
              {section.walkthrough.length} notes
              <ChevronDown size={16} aria-hidden="true" />
            </span>
          </summary>
          <ol>
            {section.walkthrough.map((step, index) => (
              <li key={`${step.lines}-${index}`}>
                <span className="docs-line-reference">Lines {step.lines}</span>
                <div>
                  {step.statement && <code>{step.statement}</code>}
                  <p>{step.explanation}</p>
                </div>
              </li>
            ))}
          </ol>
        </details>
      )}
      {section.pitfalls && section.pitfalls.length > 0 && (
        <aside className="docs-pitfalls" aria-label="Edge cases and common mistakes">
          <h3>Edge cases & common mistakes</h3>
          <ul>{section.pitfalls.map((pitfall) => <li key={pitfall}>{pitfall}</li>)}</ul>
        </aside>
      )}
    </>
  );
}
