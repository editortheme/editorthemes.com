import { mix, readableOn } from "./color";
import type { SyntaxColors, UiColors, Variant } from "./types";

const UI: (keyof UiColors)[] = ["bg", "sidebar", "panel", "fg", "muted", "border", "selection", "line", "cursor", "accent", "red", "green", "yellow", "blue", "magenta", "cyan"];
const SYNTAX: (keyof SyntaxColors)[] = ["comment", "keyword", "string", "number", "function", "type", "variable", "constant", "operator", "tag", "attribute", "punctuation"];

/** All colors of a variant as one string of 28 six-digit hex values, for data attributes and JSON. */
export function packColors(v: Variant): string {
  return [...UI.map((k) => v.ui[k]), ...SYNTAX.map((k) => v.syntax[k])].map((c) => c.slice(1, 7)).join("");
}

/** Inverse of `packColors`; returns null for malformed input. */
export function unpackColors(packed: string): { ui: UiColors; syntax: SyntaxColors } | null {
  if (!/^[0-9a-f]{168}$/i.test(packed)) return null;
  const at = (i: number) => `#${packed.slice(i * 6, i * 6 + 6)}`;
  const ui: Partial<UiColors> = {};
  const syntax: Partial<SyntaxColors> = {};
  UI.forEach((k, i) => (ui[k] = at(i)));
  SYNTAX.forEach((k, i) => (syntax[k] = at(UI.length + i)));
  return isComplete(ui, UI) && isComplete(syntax, SYNTAX) ? { ui, syntax } : null;
}

function isComplete<T extends object>(obj: Partial<T>, keys: (keyof T)[]): obj is T {
  return keys.every((k) => typeof obj[k] === "string");
}

/** CSS custom properties that paint a preview or mockup in a variant's colors. */
export function themeVars(v: { ui: UiColors; syntax: SyntaxColors }): string {
  const { ui, syntax: s } = v;
  const vars: Record<string, string> = {
    "--e-bg": ui.bg,
    "--e-side": ui.sidebar,
    "--e-panel": ui.panel,
    "--e-fg": ui.fg,
    "--e-dim": mix(ui.fg, ui.bg, 0.3),
    "--e-muted": ui.muted,
    "--e-border": ui.border,
    "--e-sel": ui.selection,
    "--e-line": ui.line,
    "--e-cursor": ui.cursor,
    "--e-accent": ui.accent,
    "--e-on-accent": readableOn(ui.accent),
    "--e-hover": mix(ui.sidebar, ui.fg, 0.08),
    "--e-red": ui.red,
    "--e-green": ui.green,
    "--e-yellow": ui.yellow,
    "--e-blue": ui.blue,
    "--e-magenta": ui.magenta,
    "--e-cyan": ui.cyan,
    "--t-com": s.comment,
    "--t-kw": s.keyword,
    "--t-str": s.string,
    "--t-num": s.number,
    "--t-fn": s.function,
    "--t-type": s.type,
    "--t-var": s.variable,
    "--t-const": s.constant,
    "--t-op": s.operator,
    "--t-tag": s.tag,
    "--t-attr": s.attribute,
    "--t-punc": s.punctuation,
  };
  return Object.entries(vars)
    .map(([k, val]) => `${k}:${val}`)
    .join(";");
}

/** `themeVars` for a packed color string. */
export function packedVars(packed: string): string | null {
  const colors = unpackColors(packed);
  return colors ? themeVars(colors) : null;
}

/** A few representative colors for small swatch strips. */
export function swatchColors(v: Variant): string[] {
  return [v.ui.bg, v.syntax.keyword, v.syntax.string, v.syntax.function, v.syntax.type];
}
