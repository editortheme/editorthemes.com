import { createHighlighter, type ThemeRegistration } from "shiki";
import { getSnippet, snippets, type Mark, type Snippet } from "./snippets";

/**
 * Code is tokenized once with a "classifier" theme in which every token category has
 * its own sentinel color. The sentinels are mapped to class names, and each theme
 * supplies the actual colors through CSS custom properties. One tokenization serves
 * every theme, and switching themes is a matter of swapping variables.
 */
const categories = {
  "t-com": "#000001",
  "t-kw": "#000002",
  "t-str": "#000003",
  "t-num": "#000004",
  "t-fn": "#000005",
  "t-type": "#000006",
  "t-var": "#000007",
  "t-const": "#000008",
  "t-op": "#000009",
  "t-tag": "#00000a",
  "t-attr": "#00000b",
  "t-punc": "#00000c",
} as const;

type Category = keyof typeof categories;

const scopes: Record<Category, string[]> = {
  "t-com": ["comment", "punctuation.definition.comment", "string.quoted.docstring", "comment.block.documentation"],
  "t-kw": [
    "keyword",
    "storage",
    "storage.type",
    "storage.modifier",
    "keyword.control",
    "keyword.operator.new",
    "keyword.operator.expression",
    "keyword.operator.logical.python",
    "variable.language.this",
    "variable.language.self",
    "punctuation.definition.template-expression",
    "meta.attribute.rust",
    "entity.name.function.decorator",
    "punctuation.definition.decorator",
  ],
  "t-str": ["string", "punctuation.definition.string", "string.quoted", "string.template"],
  "t-num": ["constant.numeric", "keyword.other.unit"],
  "t-fn": [
    "entity.name.function",
    "support.function",
    "meta.function-call.generic",
    "variable.function",
    "entity.name.function.macro",
    "support.function.builtin",
  ],
  "t-type": [
    "entity.name.type",
    "entity.name.class",
    "support.type",
    "support.class",
    "entity.other.inherited-class",
    "storage.type.primitive",
    "storage.type.numeric.go",
    "storage.type.string.go",
    "storage.type.boolean.go",
    "storage.type.core.rust",
    "entity.name.type.class",
  ],
  "t-var": [
    "variable",
    "variable.other",
    "variable.parameter",
    "variable.other.readwrite",
    "variable.other.property",
    "variable.other.object",
    "meta.definition.variable",
    "support.variable.property",
  ],
  "t-const": [
    "constant",
    "constant.language",
    "constant.character",
    "variable.other.enummember",
    "support.constant",
    "support.constant.property-value",
  ],
  "t-op": ["keyword.operator", "storage.type.function.arrow", "keyword.operator.assignment"],
  "t-tag": ["entity.name.tag", "meta.tag.metadata.doctype"],
  "t-attr": [
    "entity.other.attribute-name",
    "support.type.property-name",
    "support.type.property-name.css",
    "entity.other.attribute-name.class.css",
    "entity.other.attribute-name.id.css",
  ],
  "t-punc": [
    "punctuation",
    "meta.brace",
    "punctuation.separator",
    "punctuation.terminator",
    "punctuation.section",
    "punctuation.definition.tag",
    "punctuation.accessor",
    "keyword.operator.type.annotation",
    "keyword.operator.optional",
  ],
};

const classifier: ThemeRegistration = {
  name: "classifier",
  type: "dark",
  colors: { "editor.foreground": "#000000", "editor.background": "#ffffff" },
  tokenColors: (Object.keys(scopes) as Category[]).map((cat) => ({
    scope: scopes[cat],
    settings: { foreground: categories[cat] },
  })),
};

const colorToClass = new Map<string, string>(
  (Object.entries(categories) as [Category, string][]).map(([cls, color]) => [color, cls]),
);

interface Token {
  text: string;
  cls: string;
}

let highlighterPromise: ReturnType<typeof createHighlighter> | undefined;

function highlighter() {
  highlighterPromise ??= createHighlighter({
    themes: [classifier],
    langs: [...new Set(snippets.map((s) => s.lang))],
  });
  return highlighterPromise;
}

async function tokenize(snippet: Snippet): Promise<Token[][]> {
  const h = await highlighter();
  const { tokens } = h.codeToTokens(snippet.code, { lang: snippet.lang, theme: "classifier" });
  return tokens.map((line) =>
    line.map((t) => ({ text: t.content, cls: colorToClass.get((t.color ?? "").toLowerCase()) ?? "" })),
  );
}

function escape(text: string): string {
  return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

interface Range {
  from: number;
  to: number;
  cls: string;
}

function rangeOf(lines: string[], mark: Mark, cls: string): Range & { line: number } {
  const text = lines[mark.line - 1] ?? "";
  const from = text.indexOf(mark.text);
  if (from < 0) throw new Error(`Mark "${mark.text}" not found on line ${mark.line}`);
  return { line: mark.line, from, to: from + mark.text.length, cls };
}

function renderLine(tokens: Token[], ranges: Range[], caret: number | undefined): string {
  const cuts = new Set<number>();
  for (const r of ranges) {
    cuts.add(r.from);
    cuts.add(r.to);
  }
  if (caret !== undefined) cuts.add(caret);

  let out = "";
  let col = 0;
  for (const token of tokens) {
    let start = 0;
    const len = token.text.length;
    const points = [...cuts].filter((c) => c > col && c < col + len).map((c) => c - col).sort((a, b) => a - b);
    for (const end of [...points, len]) {
      const piece = token.text.slice(start, end);
      const abs = col + start;
      if (caret === abs) out += '<i class="caret"></i>';
      const extra = ranges.filter((r) => abs >= r.from && abs < r.to).map((r) => r.cls);
      const cls = [token.cls, ...extra].filter(Boolean).join(" ");
      out += cls ? `<span class="${cls}">${escape(piece)}</span>` : escape(piece);
      start = end;
    }
    col += len;
  }
  if (caret !== undefined && caret >= col) out += '<i class="caret"></i>';
  return out;
}

const cache = new Map<string, string>();

/** Full editor view with line numbers, git markers, selection, cursor and a diagnostic. */
export async function codeHtml(id: string): Promise<string> {
  const key = `full:${id}`;
  const hit = cache.get(key);
  if (hit) return hit;

  const snippet = getSnippet(id);
  const tokens = await tokenize(snippet);
  const lines = snippet.code.split("\n");
  const sel = rangeOf(lines, snippet.selection, "sel");
  const err = rangeOf(lines, snippet.error, "err");
  const cur = rangeOf(lines, snippet.cursor, "");
  const caretCol = snippet.cursor.at === "end" ? cur.to : cur.from;

  const rows = tokens.map((lineTokens, i) => {
    const n = i + 1;
    const ranges = [sel, err].filter((r) => r.line === n);
    const caret = n === cur.line ? caretCol : undefined;
    const git = snippet.added.includes(n) ? "add" : snippet.modified.includes(n) ? "mod" : "";
    const attrs = [
      `class="l${n === snippet.current ? " cur" : ""}"`,
      git ? `data-git="${git}"` : "",
      snippet.deletedAfter.includes(n) ? "data-del" : "",
      n === err.line ? "data-diag" : "",
    ]
      .filter(Boolean)
      .join(" ");
    const vt = n === err.line ? `<span class="vt">■ ${escape(snippet.error.message)}</span>` : "";
    return `<div ${attrs}><span class="g"></span><span class="n">${n}</span><span class="c">${renderLine(lineTokens, ranges, caret)}${vt}</span></div>`;
  });

  const html = rows.join("");
  cache.set(key, html);
  return html;
}

/** Compact, undecorated excerpt for theme cards. */
export async function previewHtml(id: string): Promise<string> {
  const key = `preview:${id}`;
  const hit = cache.get(key);
  if (hit) return hit;

  const snippet = getSnippet(id);
  const tokens = await tokenize(snippet);
  const [start, end] = snippet.preview;
  const rows = tokens.slice(start - 1, end).map((lineTokens, i) => {
    return `<div class="l"><span class="n">${start + i}</span><span class="c">${renderLine(lineTokens, [], undefined)}</span></div>`;
  });
  const html = rows.join("");
  cache.set(key, html);
  return html;
}

/** Minimap: one row per line, one bar per token, colored like the token. */
export async function minimapHtml(id: string): Promise<string> {
  const key = `minimap:${id}`;
  const hit = cache.get(key);
  if (hit) return hit;

  const snippet = getSnippet(id);
  const tokens = await tokenize(snippet);
  const rows = tokens.map((line) => {
    let out = "";
    let pending = 0;
    for (const token of line) {
      const text = token.text.replace(/\t/g, "    ");
      const lead = text.length - text.trimStart().length;
      const body = text.trim().length;
      pending += lead;
      if (body > 0) {
        out += `<i class="${token.cls || "t-plain"}" style="margin-left:${pending * 1.6}px;width:${body * 1.6}px"></i>`;
        pending = text.length - lead - body;
      }
    }
    return `<div>${out}</div>`;
  });
  const html = rows.join("");
  cache.set(key, html);
  return html;
}

/** Cursor position for status bars, 1-based like editors show it. */
export function cursorPosition(id: string): { line: number; col: number } {
  const snippet = getSnippet(id);
  const lines = snippet.code.split("\n");
  const r = rangeOf(lines, snippet.cursor, "");
  return { line: snippet.cursor.line, col: (snippet.cursor.at === "end" ? r.to : r.from) + 1 };
}
