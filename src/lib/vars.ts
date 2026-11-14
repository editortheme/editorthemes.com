import { mix, readableOn } from "./color";
import type { Variant } from "./types";

/** CSS custom properties that paint a preview or mockup in a variant's colors. */
export function themeVars(v: Variant): string {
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

/** A few representative colors for small swatch strips. */
export function swatchColors(v: Variant): string[] {
  return [v.ui.bg, v.syntax.keyword, v.syntax.string, v.syntax.function, v.syntax.type];
}
