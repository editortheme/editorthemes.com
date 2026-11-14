import { contrast, distance, flatten, isHex, oklch } from "../../../src/lib/color.ts";
import type { EditorId, Kind, Pricing, SyntaxColors, UiColors } from "../../../src/lib/types.ts";

/** One theme variant as extracted from a source file, in the shape `defineFamily` accepts. */
export interface ExtractedVariant {
  name: string;
  /** Name the editor uses to activate it, when that differs from `name`. */
  activate?: string;
  kind: Kind;
  ui: Pick<UiColors, "bg" | "fg"> & Partial<UiColors>;
  syntax: SyntaxColors;
}

export type Metric = "installs" | "downloads" | "stars";

/** One installable theme package from one source. */
export interface SourceItem {
  editor: EditorId;
  /** Marketplace id, plugin id, extension id or GitHub "owner/repo". */
  id: string;
  name: string;
  author: string;
  description: string;
  /** Lowercase GitHub "owner/repo", when known. */
  repo?: string;
  homepage?: string;
  license?: string;
  url?: string;
  count: number;
  metric: Metric;
  updated?: string;
  pricing?: Pricing;
  /** Activation command or name for terminal editors. */
  activate?: string;
  variants: ExtractedVariant[];
  /** Other editors the same package installs into (a Vim script scheme also works in Neovim). */
  alsoFor?: EditorId[];
  /** Colorscheme names a Vim/Neovim package provides, including ones without readable colors. */
  colorschemes?: string[];
}

const NAMED: Record<string, string> = {
  black: "#000000",
  white: "#ffffff",
  red: "#ff0000",
  green: "#008000",
  blue: "#0000ff",
  yellow: "#ffff00",
  cyan: "#00ffff",
  magenta: "#ff00ff",
  gray: "#808080",
  grey: "#808080",
  orange: "#ffa500",
  purple: "#800080",
  pink: "#ffc0cb",
  brown: "#a52a2a",
  silver: "#c0c0c0",
  navy: "#000080",
  teal: "#008080",
  maroon: "#800000",
  olive: "#808000",
  lime: "#00ff00",
  aqua: "#00ffff",
  fuchsia: "#ff00ff",
  darkgray: "#a9a9a9",
  darkgrey: "#a9a9a9",
  lightgray: "#d3d3d3",
  lightgrey: "#d3d3d3",
  darkred: "#8b0000",
  darkgreen: "#006400",
  darkblue: "#00008b",
  darkcyan: "#008b8b",
  darkmagenta: "#8b008b",
  darkyellow: "#808000",
  lightred: "#ff8080",
  lightgreen: "#90ee90",
  lightblue: "#add8e6",
  lightcyan: "#e0ffff",
  lightmagenta: "#ff80ff",
  lightyellow: "#ffffe0",
  orchid: "#da70d6",
  gold: "#ffd700",
  coral: "#ff7f50",
  salmon: "#fa8072",
  khaki: "#f0e68c",
  violet: "#ee82ee",
  indigo: "#4b0082",
  tomato: "#ff6347",
  turquoise: "#40e0d0",
  wheat: "#f5deb3",
  tan: "#d2b48c",
  plum: "#dda0dd",
  crimson: "#dc143c",
  chocolate: "#d2691e",
  firebrick: "#b22222",
  seagreen: "#2e8b57",
  steelblue: "#4682b4",
  slategray: "#708090",
  slategrey: "#708090",
  dimgray: "#696969",
  dimgrey: "#696969",
};

const hex2 = (n: number) => Math.round(Math.min(255, Math.max(0, n))).toString(16).padStart(2, "0");

/** Normalize any color notation found in theme files to #rrggbb or #rrggbbaa, or undefined. */
export function normColor(value: unknown): string | undefined {
  if (typeof value !== "string") return undefined;
  let v = value.trim().toLowerCase();
  if (!v || v === "none" || v === "transparent" || v === "inherit" || v === "default") return undefined;
  if (NAMED[v]) return NAMED[v];
  if (/^[0-9a-f]{6}([0-9a-f]{2})?$/.test(v)) v = `#${v}`;
  if (/^0x[0-9a-f]{6}$/.test(v)) v = `#${v.slice(2)}`;
  if (/^#[0-9a-f]{3,4}$/.test(v)) v = "#" + [...v.slice(1)].map((c) => c + c).join("");
  if (/^#[0-9a-f]{6}([0-9a-f]{2})?$/.test(v)) {
    if (v.length === 9 && v.endsWith("ff")) return v.slice(0, 7);
    if (v.length === 9 && v.endsWith("00")) return undefined;
    return v;
  }
  const rgb = /^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)(?:[\s,/]+([\d.]+%?))?\s*\)$/.exec(v);
  if (rgb) {
    const [, r = "0", g = "0", b = "0", a] = rgb;
    let alpha = a === undefined ? 1 : a.endsWith("%") ? parseFloat(a) / 100 : parseFloat(a);
    if (alpha > 1) alpha = 1;
    if (alpha <= 0) return undefined;
    const base = `#${hex2(+r)}${hex2(+g)}${hex2(+b)}`;
    return alpha >= 1 ? base : base + hex2(alpha * 255);
  }
  return undefined;
}

/** Opaque version of a color over a background. */
export function solid(color: string | undefined, bg: string): string | undefined {
  if (!color || !isHex(color) || !isHex(bg)) return undefined;
  return flatten(color, bg.slice(0, 7));
}

export function kindOf(bg: string): Kind {
  return oklch(bg.slice(0, 7)).l < 0.6 ? "dark" : "light";
}

const SYNTAX_KEYS: (keyof SyntaxColors)[] = [
  "comment",
  "keyword",
  "string",
  "number",
  "function",
  "type",
  "variable",
  "constant",
  "operator",
  "tag",
  "attribute",
  "punctuation",
];

/**
 * Build a complete variant from partial colors. Missing syntax colors fall back on related
 * categories, then the foreground. Returns null when the result is not a usable theme.
 */
export function finishVariant(input: {
  name: string;
  activate?: string;
  kind?: Kind;
  ui: Partial<Record<keyof UiColors, string | undefined>>;
  syntax: Partial<Record<keyof SyntaxColors, string | undefined>>;
}): ExtractedVariant | null {
  const bgRaw = input.ui.bg;
  if (!bgRaw) return null;
  const bg = flatten(bgRaw, "#000000");
  const fgRaw = input.ui.fg;
  if (!fgRaw) return null;
  const fg = flatten(fgRaw, bg);
  if (contrast(bg, fg) < 1.8) return null;

  const s = input.syntax;
  const pick = (...values: (string | undefined)[]): string => {
    for (const v of values) {
      const c = solid(v, bg);
      if (c && contrast(c, bg) >= 1.15) return c;
    }
    return fg;
  };
  const syntax: SyntaxColors = {
    comment: pick(s.comment, input.ui.muted),
    keyword: pick(s.keyword, s.operator),
    string: pick(s.string),
    number: pick(s.number, s.constant),
    function: pick(s.function),
    type: pick(s.type, s.function),
    variable: pick(s.variable, fg),
    constant: pick(s.constant, s.number),
    operator: pick(s.operator, s.punctuation, s.keyword),
    tag: pick(s.tag, s.keyword),
    attribute: pick(s.attribute, s.function),
    punctuation: pick(s.punctuation, s.operator, fg),
  };

  // A theme whose code is all one color is an icon theme or a broken file, not a color theme.
  const distinct = new Set(SYNTAX_KEYS.map((k) => syntax[k]).filter((c) => distance(c, fg) > 0.04));
  if (distinct.size < 2) return null;

  const ui: ExtractedVariant["ui"] = { bg, fg };
  for (const [key, value] of Object.entries(input.ui) as [keyof UiColors, string | undefined][]) {
    if (key === "bg" || key === "fg" || !value) continue;
    // Translucent UI colors are kept as-is; defineFamily flattens them over the background.
    if (isHex(value)) ui[key] = value;
  }

  return {
    name: input.name.trim(),
    ...(input.activate ? { activate: input.activate } : {}),
    kind: input.kind ?? kindOf(bg),
    ui,
    syntax,
  };
}

/** Lowercase "owner/repo" from any GitHub URL-ish string. */
export function githubRepo(value: unknown): string | undefined {
  if (typeof value !== "string") return undefined;
  const m = /github\.com[/:]([\w.-]+)\/([\w.-]+?)(?:\.git)?(?:[/#?].*)?$/i.exec(value.trim());
  if (!m) return undefined;
  const [, owner = "", repo = ""] = m;
  if (!owner || !repo) return undefined;
  return `${owner}/${repo}`.toLowerCase();
}
