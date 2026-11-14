import { flatten, mix, oklch } from "../lib/color";
import type { Family, Kind, Port, Pricing, SyntaxColors, Tone, UiColors, Variant } from "../lib/types";

export interface VariantInput {
  slug: string;
  name: string;
  kind: Kind;
  ui: Pick<UiColors, "bg" | "fg"> & Partial<UiColors>;
  syntax: SyntaxColors;
}

export interface FamilyInput {
  slug: string;
  name: string;
  author: string;
  description: string;
  repo?: string;
  homepage?: string;
  license?: string;
  tags?: string[];
  popularity: number;
  pricing?: Pricing;
  featured?: Family["featured"];
  defaultVariant?: string;
  variants: VariantInput[];
  ports: Port[];
}

export function toneOf(bg: string): Tone {
  const { c, h } = oklch(bg);
  if (c < 0.014) return "neutral";
  if (h >= 95 && h < 175) return "green";
  if (h >= 175 && h < 275) return "blue";
  if (h >= 275 && h < 335) return "purple";
  return "warm";
}

function defineVariant(input: VariantInput): Variant {
  const { kind } = input;
  const bg = flatten(input.ui.bg, "#000000");
  const fg = flatten(input.ui.fg, bg);
  const over = (c: string | undefined, fallback: string) => flatten(c ?? fallback, bg);

  const s = input.syntax;
  const syntax: SyntaxColors = {
    comment: over(s.comment, fg),
    keyword: over(s.keyword, fg),
    string: over(s.string, fg),
    number: over(s.number, fg),
    function: over(s.function, fg),
    type: over(s.type, fg),
    variable: over(s.variable, fg),
    constant: over(s.constant, fg),
    operator: over(s.operator, fg),
    tag: over(s.tag, fg),
    attribute: over(s.attribute, fg),
    punctuation: over(s.punctuation, fg),
  };

  const u = input.ui;
  const sidebar = over(u.sidebar, mix(bg, "#000000", kind === "dark" ? 0.18 : 0.035));
  const ui: UiColors = {
    bg,
    fg,
    sidebar,
    panel: over(u.panel, sidebar),
    muted: over(u.muted, mix(fg, bg, 0.5)),
    border: over(u.border, mix(bg, fg, kind === "dark" ? 0.1 : 0.13)),
    selection: over(u.selection, mix(bg, fg, 0.16)),
    line: over(u.line, mix(bg, fg, 0.045)),
    cursor: over(u.cursor, fg),
    accent: over(u.accent, syntax.function),
    red: over(u.red, syntax.tag),
    green: over(u.green, syntax.string),
    yellow: over(u.yellow, syntax.type),
    blue: over(u.blue, syntax.function),
    magenta: over(u.magenta, syntax.keyword),
    cyan: over(u.cyan, syntax.operator),
  };

  return { slug: input.slug, name: input.name, kind, tone: toneOf(bg), ui, syntax };
}

export function defineFamily(input: FamilyInput): Family {
  const variants = input.variants.map(defineVariant);
  const first = variants[0];
  if (!first) throw new Error(`Family ${input.slug} has no variants`);
  const defaultVariant = input.defaultVariant ?? first.slug;
  if (!variants.some((v) => v.slug === defaultVariant)) {
    throw new Error(`Family ${input.slug}: unknown default variant ${defaultVariant}`);
  }
  const slugs = new Set<string>();
  for (const v of variants) {
    if (slugs.has(v.slug)) throw new Error(`Family ${input.slug}: duplicate variant ${v.slug}`);
    slugs.add(v.slug);
  }
  return {
    slug: input.slug,
    name: input.name,
    author: input.author,
    description: input.description,
    repo: input.repo,
    homepage: input.homepage,
    license: input.license,
    tags: input.tags ?? [],
    popularity: input.popularity,
    pricing: input.pricing ?? { model: "free" },
    featured: input.featured,
    defaultVariant,
    variants,
    ports: input.ports,
  };
}

/** Shorthand for a syntax palette built from a handful of base colors. */
export function syntax(s: SyntaxColors): SyntaxColors {
  return s;
}
