import { Code2 } from "lucide-react";
import type { GuideSection } from "../../../docs/types";
import CopyCode from "./CopyCode";
import WrapToggle from "./WrapToggle";
import { highlightCode } from "./highlight-code";

type Props = {
  code: NonNullable<GuideSection["code"]>;
};

export default function DocsCode({ code }: Props) {
  const lines = highlightCode(code.value, code.language);
  const startLine = code.startLine ?? 1;

  return (
    <div className="docs-code-block">
      <div className="docs-code-label">
        <span className="docs-code-filename">
          <Code2 size={16} aria-hidden="true" />
          {code.filename}
        </span>
        <div className="docs-code-actions">
          <span className="docs-code-language">{code.language}</span>
          <WrapToggle />
          <CopyCode value={code.value} />
        </div>
      </div>
      <pre
        tabIndex={0}
        aria-label={`${code.language} example: ${code.filename}`}
      >
        <code>
          {lines.map((tokens, index) => (
            <span className="docs-code-line" key={index}>
              <span className="docs-code-number" aria-hidden="true">
                {startLine + index}
              </span>
              <span className="docs-code-text">
                {tokens.map((token, tokenIndex) => (
                  <span className={`docs-token-${token.kind}`} key={tokenIndex}>
                    {token.value}
                  </span>
                ))}
                {index < lines.length - 1 ? "\n" : null}
              </span>
            </span>
          ))}
        </code>
      </pre>
      <div className="docs-code-footer">
        <span>{lines.length} lines</span>
        <span>
          {code.startLine
            ? `Source lines ${startLine}–${startLine + lines.length - 1}`
            : code.language}
        </span>
      </div>
    </div>
  );
}
