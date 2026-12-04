import { ChevronDown, Code2 } from "lucide-react";
import type { GuideSection } from "../../../docs/types";

type Props = {
  code: NonNullable<GuideSection["code"]>;
  collapsed?: boolean;
};

export default function DocsCode({ code, collapsed = false }: Props) {
  return (
    <details className="docs-code-block" open={!collapsed}>
      <summary className="docs-code-label">
        <span className="docs-code-filename">
          <Code2 size={16} aria-hidden="true" />
          {code.filename}
          {code.startLine && <span> · from line {code.startLine}</span>}
        </span>
        <span className="docs-disclosure-label">
          {code.language}
          <ChevronDown size={16} aria-hidden="true" />
        </span>
      </summary>
      <pre
        tabIndex={0}
        aria-label={`${code.language} example: ${code.filename}`}
      >
        <code>{code.value}</code>
      </pre>
    </details>
  );
}
