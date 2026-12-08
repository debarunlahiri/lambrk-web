type TokenKind =
  | "comment"
  | "string"
  | "keyword"
  | "number"
  | "type"
  | "function"
  | "annotation"
  | "operator"
  | "plain";

type Token = { kind: TokenKind; value: string };

const javaKeywords = new Set(
  "abstract assert boolean break byte case catch char class const continue default do double else enum extends final finally float for if implements import instanceof int interface long native new package private protected public record return sealed short static strictfp super switch synchronized this throw throws transient try var void volatile while yield permits non-sealed".split(" "),
);

const scriptKeywords = new Set(
  "abstract as async await break case catch class const continue debugger declare default delete do else enum export extends finally for from function get if implements import in infer instanceof interface is keyof let namespace new of private protected public readonly return satisfies set static super switch this throw try type typeof var void while with yield".split(" "),
);

// Match the complete source before splitting lines so block comments and
// multiline strings keep their token color across line boundaries.
const tokenPattern = /\/\*[\s\S]*?(?:\*\/|$)|\/\/[^\r\n]*|"""[\s\S]*?(?:"""|$)|"(?:\\[\s\S]|[^"\\])*"|'(?:\\[\s\S]|[^'\\])*'|`(?:\\[\s\S]|[^`\\])*`|@[A-Za-z_$][\w$]*(?:\.[A-Za-z_$][\w$]*)*|\b(?:0[xX][\da-fA-F_]+|0[bB][01_]+|\d[\d_]*(?:\.[\d_]+)?(?:[eE][+-]?[\d_]+)?[fFdDlLnN]?)\b|[A-Za-z_$][\w$]*|[+\-*/%=!<>&|?:~^]+|\s+|./g;

const sqlKeywords = new Set(
  "select from where join left right full outer inner on group by order having and or not null is in exists between like as with union all intersect minus case when then else end distinct insert into values update set delete merge using matched create view table index procedure begin open for over partition rows range preceding following current row unbounded offset fetch first next only ties asc desc nulls last date interval pivot unpivot connect level".split(" "),
);

const sqlPattern = /\/\*[\s\S]*?(?:\*\/|$)|--[^\r\n]*|'(?:''|[^'])*'|\b\d+(?:\.\d+)?\b|:?[A-Za-z_][\w$]*|[+\-*/%=!<>|]+|\s+|./g;

export function highlightCode(source: string, language: string): Token[][] {
  const supported = [
    "java",
    "tsx",
    "typescript",
    "javascript",
    "jsx",
  ].includes(language);
  const keywords = language === "java" ? javaKeywords : scriptKeywords;
  const lines: Token[][] = [[]];

  const sql = language === "sql";

  for (const match of source.matchAll(sql ? sqlPattern : tokenPattern)) {
    const value = match[0];
    let kind: TokenKind = "plain";

    if (sql) {
      if (value.startsWith("--") || value.startsWith("/*")) kind = "comment";
      else if (value.startsWith("'")) kind = "string";
      else if (sqlKeywords.has(value.toLowerCase())) kind = "keyword";
      else if (/^\d/.test(value)) kind = "number";
      else if (/^[A-Za-z_]/.test(value) && /^\s*\(/.test(source.slice(match.index + value.length))) kind = "function";
    } else if (supported) {
      if (value.startsWith("//") || value.startsWith("/*")) {
        kind = "comment";
      } else if (/^["'`]/.test(value)) {
        kind = "string";
      } else if (keywords.has(value) || /^(true|false|null|undefined)$/.test(value)) {
        kind = "keyword";
      } else if (/^\d/.test(value)) {
        kind = "number";
      } else if (value.startsWith("@")) {
        kind = "annotation";
      } else if (
        /^[A-Z][\w$]*$/.test(value) ||
        /^(string|number|boolean|unknown|never|any)$/.test(value)
      ) {
        kind = "type";
      } else if (
        /^[A-Za-z_$]/.test(value) &&
        /^\s*\(/.test(source.slice(match.index + value.length))
      ) {
        kind = "function";
      } else if (/^[+\-*/%=!<>&|?:~^]+$/.test(value)) {
        kind = "operator";
      }
    }

    value.split("\n").forEach((part, index) => {
      if (index > 0) {
        lines.push([]);
      }
      if (part) {
        lines[lines.length - 1].push({ kind, value: part });
      }
    });
  }

  return lines;
}
