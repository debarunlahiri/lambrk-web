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
      {section.pitfalls && section.pitfalls.length > 0 && (
        <aside className="docs-pitfalls" aria-label="Edge cases and common mistakes">
          <h3>Edge cases & common mistakes</h3>
          <ul>{section.pitfalls.map((pitfall) => <li key={pitfall}>{pitfall}</li>)}</ul>
        </aside>
      )}
    </>
  );
}
