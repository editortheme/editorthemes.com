import { XMLParser } from "fast-xml-parser";
import type { Kind, SyntaxColors, UiColors } from "../../../src/lib/types.ts";
import { normColor } from "./palette.ts";

/** IntelliJ writes colors as Integer.toHexString, which drops leading zeros. */
function jbColor(value: unknown): string | undefined {
  if (typeof value !== "string" || value === "") return undefined;
  const v = value.trim().replace(/^#/, "");
  if (/^[0-9a-f]{1,6}$/i.test(v)) return `#${v.padStart(6, "0").toLowerCase()}`;
  if (/^[0-9a-f]{8}$/i.test(v)) return normColor(`#${v}`);
  return normColor(value);
}

interface XmlOption {
  name?: string;
  value?: string | { option?: XmlOption | XmlOption[] };
  baseAttributes?: string;
}

const asArray = <T>(v: T | T[] | undefined): T[] => (v === undefined ? [] : Array.isArray(v) ? v : [v]);

export interface ParsedScheme {
  name?: string;
  parent?: string;
  colors: Map<string, string>;
  /** Attribute name → foreground/background, after following baseAttributes inside this file. */
  fg: (key: string) => string | undefined;
  bg: (key: string) => string | undefined;
}

const parser = new XMLParser({ ignoreAttributes: false, attributeNamePrefix: "", parseAttributeValue: false, parseTagValue: false });

// The inherited defaults of IntelliJ's two base schemes, for attributes a scheme leaves out.
const DARCULA: Record<string, string> = {
  TEXT_FG: "#a9b7c6",
  TEXT_BG: "#2b2b2b",
  DEFAULT_KEYWORD: "#cc7832",
  DEFAULT_STRING: "#6a8759",
  DEFAULT_NUMBER: "#6897bb",
  DEFAULT_FUNCTION_DECLARATION: "#ffc66d",
  DEFAULT_CLASS_NAME: "#a9b7c6",
  DEFAULT_CONSTANT: "#9876aa",
  DEFAULT_INSTANCE_FIELD: "#9876aa",
  DEFAULT_LINE_COMMENT: "#808080",
  DEFAULT_OPERATION_SIGN: "#a9b7c6",
  DEFAULT_TAG: "#e8bf6a",
  DEFAULT_ATTRIBUTE: "#bababa",
  DEFAULT_COMMA: "#cc7832",
  CARET_ROW_COLOR: "#323232",
  SELECTION_BACKGROUND: "#214283",
  LINE_NUMBERS_COLOR: "#606366",
  CARET_COLOR: "#bbbbbb",
};
const DEFAULT_LIGHT: Record<string, string> = {
  TEXT_FG: "#000000",
  TEXT_BG: "#ffffff",
  DEFAULT_KEYWORD: "#000080",
  DEFAULT_STRING: "#008000",
  DEFAULT_NUMBER: "#0000ff",
  DEFAULT_FUNCTION_DECLARATION: "#00627a",
  DEFAULT_CLASS_NAME: "#000000",
  DEFAULT_CONSTANT: "#660e7a",
  DEFAULT_INSTANCE_FIELD: "#660e7a",
  DEFAULT_LINE_COMMENT: "#808080",
  DEFAULT_OPERATION_SIGN: "#000000",
  DEFAULT_TAG: "#000080",
  DEFAULT_ATTRIBUTE: "#0000ff",
  DEFAULT_COMMA: "#000000",
  CARET_ROW_COLOR: "#fffae3",
  SELECTION_BACKGROUND: "#a6d2ff",
  LINE_NUMBERS_COLOR: "#999999",
  CARET_COLOR: "#000000",
};

export function parseScheme(xml: string): ParsedScheme | null {
  let doc: unknown;
  try {
    doc = parser.parse(xml);
  } catch {
    return null;
  }
  if (!doc || typeof doc !== "object" || !("scheme" in doc)) return null;
  const scheme = (doc as { scheme: Record<string, unknown> }).scheme;
  if (!scheme || typeof scheme !== "object") return null;

  const colors = new Map<string, string>();
  const colorBlock = scheme.colors as { option?: XmlOption | XmlOption[] } | undefined;
  for (const o of asArray(colorBlock?.option)) {
    const c = typeof o.value === "string" ? jbColor(o.value) : undefined;
    if (o.name && c) colors.set(o.name, c);
  }

  const attrs = new Map<string, { fg?: string; bg?: string; base?: string }>();
  const attrBlock = scheme.attributes as { option?: XmlOption | XmlOption[] } | undefined;
  for (const o of asArray(attrBlock?.option)) {
    if (!o.name) continue;
    const entry: { fg?: string; bg?: string; base?: string } = { base: o.baseAttributes };
    const inner = typeof o.value === "object" ? asArray(o.value.option) : [];
    for (const v of inner) {
      if (v.name === "FOREGROUND") entry.fg = jbColor(v.value);
      if (v.name === "BACKGROUND") entry.bg = jbColor(v.value);
    }
    attrs.set(o.name, entry);
  }

  const follow = (key: string, field: "fg" | "bg"): string | undefined => {
    let k: string | undefined = key;
    for (let i = 0; k && i < 6; i++) {
      const a = attrs.get(k);
      if (!a) return undefined;
      if (a[field]) return a[field];
      k = a.base;
    }
    return undefined;
  };

  return {
    name: typeof scheme.name === "string" ? scheme.name : undefined,
    parent: typeof scheme.parent_scheme === "string" ? scheme.parent_scheme : undefined,
    colors,
    fg: (key) => follow(key, "fg"),
    bg: (key) => follow(key, "bg"),
  };
}

export function schemeKind(s: ParsedScheme, darkHint?: boolean): Kind {
  if (darkHint !== undefined) return darkHint ? "dark" : "light";
  return /darcula|dark/i.test(s.parent ?? "") ? "dark" : s.parent ? "light" : "dark";
}

/** Editor colors from a scheme, falling back on its base scheme's defaults. */
export function schemeColors(s: ParsedScheme, kind: Kind): { ui: Partial<UiColors>; syntax: Partial<SyntaxColors> } {
  const base = kind === "dark" ? DARCULA : DEFAULT_LIGHT;
  const fg = (...keys: string[]): string | undefined => {
    for (const k of keys) {
      const c = s.fg(k);
      if (c) return c;
    }
    return base[keys[keys.length - 1] ?? ""] ?? base[keys[0] ?? ""];
  };
  const text = s.fg("TEXT") ?? base.TEXT_FG;
  return {
    ui: {
      bg: s.bg("TEXT") ?? base.TEXT_BG,
      fg: text,
      line: s.colors.get("CARET_ROW_COLOR") ?? base.CARET_ROW_COLOR,
      selection: s.colors.get("SELECTION_BACKGROUND") ?? base.SELECTION_BACKGROUND,
      muted: s.colors.get("LINE_NUMBERS_COLOR") ?? base.LINE_NUMBERS_COLOR,
      cursor: s.colors.get("CARET_COLOR") ?? base.CARET_COLOR,
      sidebar: s.colors.get("GUTTER_BACKGROUND"),
      red: s.fg("CONSOLE_RED_OUTPUT") ?? s.colors.get("DELETED_LINES_COLOR"),
      green: s.fg("CONSOLE_GREEN_OUTPUT") ?? s.colors.get("ADDED_LINES_COLOR"),
      yellow: s.fg("CONSOLE_YELLOW_OUTPUT"),
      blue: s.fg("CONSOLE_BLUE_OUTPUT"),
      magenta: s.fg("CONSOLE_MAGENTA_OUTPUT"),
      cyan: s.fg("CONSOLE_CYAN_OUTPUT"),
    },
    syntax: {
      comment: fg("DEFAULT_LINE_COMMENT"),
      keyword: fg("JS.KEYWORD", "DEFAULT_KEYWORD"),
      string: fg("DEFAULT_STRING"),
      number: fg("DEFAULT_NUMBER"),
      function: fg("DEFAULT_FUNCTION_DECLARATION"),
      type: s.fg("DEFAULT_CLASS_NAME") ?? s.fg("DEFAULT_INTERFACE_NAME") ?? s.fg("DEFAULT_CLASS_REFERENCE") ?? base.DEFAULT_CLASS_NAME,
      variable: s.fg("DEFAULT_LOCAL_VARIABLE") ?? s.fg("DEFAULT_IDENTIFIER") ?? text,
      constant: fg("DEFAULT_CONSTANT"),
      operator: s.fg("DEFAULT_OPERATION_SIGN") ?? text,
      tag: fg("HTML_TAG_NAME", "XML_TAG_NAME", "DEFAULT_TAG"),
      attribute: fg("HTML_ATTRIBUTE_NAME", "XML_ATTRIBUTE_NAME", "DEFAULT_ATTRIBUTE"),
      punctuation: s.fg("DEFAULT_COMMA") ?? s.fg("DEFAULT_SEMICOLON") ?? s.fg("DEFAULT_DOT") ?? text,
    },
  };
}
