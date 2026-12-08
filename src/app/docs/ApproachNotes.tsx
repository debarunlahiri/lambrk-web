import { ListChecks, Table2 } from "lucide-react";
import type { GuideSection } from "../../../docs/types";

export default function ApproachNotes({ section }: { section: GuideSection }) {
  if (section.approach) {
    const { description, steps, tables } = section.approach;

    return (
      <div className="docs-approach-guide">
        <section className="docs-approach-workflow" aria-label="Problem-solving steps">
          <header className="docs-approach-heading">
            <ListChecks size={20} aria-hidden="true" />
            <div>
              <h3>Plan your solution</h3>
              <p>{description}</p>
            </div>
          </header>
          <ol className="docs-approach-steps">
            {steps.map((step, index) => (
              <li key={step.title}>
                <span className="docs-step-number" aria-hidden="true">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <div>
                  <h4>{step.title}</h4>
                  <p>{step.description}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>
        {tables.map((table) => (
          <section
            className="docs-approach-reference"
            key={table.title}
            aria-label={table.title}
          >
            <header className="docs-approach-heading">
              <Table2 size={20} aria-hidden="true" />
              <div>
                <h3>{table.title}</h3>
                <p>{table.description}</p>
              </div>
            </header>
            <div
              className="docs-table-scroll"
              tabIndex={0}
              role="region"
              aria-label={`${table.title} table`}
            >
              <table>
                <caption className="sr-only">{table.title}</caption>
                <thead>
                  <tr>
                    {table.columns.map((column) => (
                      <th scope="col" key={column}>
                        {column}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {table.rows.map((row) => (
                    <tr key={row[0]}>
                      {row.map((cell, index) =>
                        index === 0 ? (
                          <th scope="row" key={index}>{cell}</th>
                        ) : (
                          <td key={index}>{cell}</td>
                        ),
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        ))}
      </div>
    );
  }

  if (!section.notes?.length) {
    return null;
  }

  return (
    <aside className="docs-author-notes" aria-label="Algorithm approach">
      <h3>Approach</h3>
      {section.notes.map((note, index) => (
        <p key={index}>{note}</p>
      ))}
    </aside>
  );
}
