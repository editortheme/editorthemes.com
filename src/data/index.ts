import type { Editor, EditorId, Family, Port, Variant } from "../lib/types";
import { editors } from "./editors";
import { curatedPatches, generatedFamilies } from "./generated";
import { curated } from "./curated";

const all: Family[] = [...curated];

// Hand-curated families take priority; marketplace data adds real popularity and missing ports.
const patches = curatedPatches();
for (const f of all) {
  const patch = patches.get(f.slug);
  if (!patch) continue;
  if (patch.popularity) f.popularity = patch.popularity;
  const covered = new Set(f.ports.map((p) => p.editor));
  f.ports.push(...patch.ports.filter((p) => !covered.has(p.editor)));
}
all.push(...generatedFamilies(new Set(all.map((f) => f.slug))));

const families = [...all].sort((a, b) => b.popularity - a.popularity || a.name.localeCompare(b.name));
const bySlug = new Map<string, Family>();
for (const f of families) {
  if (bySlug.has(f.slug)) throw new Error(`Duplicate family slug: ${f.slug}`);
  bySlug.set(f.slug, f);
}

export function getFamilies(): Family[] {
  return families;
}

export function getFamily(slug: string): Family {
  const family = bySlug.get(slug);
  if (!family) throw new Error(`Unknown family: ${slug}`);
  return family;
}

export function getVariant(family: Family, slug: string): Variant {
  const variant = family.variants.find((v) => v.slug === slug);
  if (!variant) throw new Error(`Unknown variant ${slug} in ${family.slug}`);
  return variant;
}

export function defaultVariant(family: Family): Variant {
  return getVariant(family, family.defaultVariant);
}

export function portsFor(family: Family, editor: EditorId): Port[] {
  return family.ports.filter((p) => p.editor === editor);
}

export function hasEditor(family: Family, editor: EditorId): boolean {
  return family.ports.some((p) => p.editor === editor);
}

/** Editors a family is available for, in the canonical editor order. */
export function editorsFor(family: Family): Editor[] {
  return editors.filter((e) => hasEditor(family, e.id));
}

export function familiesForEditor(editor: EditorId): Family[] {
  return families.filter((f) => hasEditor(f, editor));
}

export function featuredFamilies(): Family[] {
  return families
    .filter((f) => f.featured)
    .sort((a, b) => (b.featured?.since ?? "").localeCompare(a.featured?.since ?? "") || b.popularity - a.popularity);
}

/** The part of a variant's name that tells it apart: "Storm" for "Tokyo Night Storm"; empty when it is just the family name. */
export function variantSuffix(family: Family, variant: Variant): string {
  const name = variant.name.trim();
  const lower = name.toLowerCase();
  const familyLower = family.name.toLowerCase();
  // "Absolutely" in "Absolutely Theme" adds nothing.
  if (lower === familyLower || familyLower.startsWith(`${lower} `) || familyLower.endsWith(` ${lower}`)) return "";
  if (!lower.startsWith(`${familyLower} `)) return name;
  const rest = name.slice(family.name.length).replace(/^[\s:–—-]+/, "");
  return /^\(.+\)$/.test(rest) ? rest.slice(1, -1) : rest;
}

/** Family and variant name together, without repeating the family name. */
export function fullName(family: Family, variant: Variant): string {
  const suffix = variantSuffix(family, variant);
  return suffix ? `${family.name} ${suffix}` : family.name;
}

export function variantUrl(family: Family, variant: Variant): string {
  return variant.slug === family.defaultVariant ? `/themes/${family.slug}` : `/themes/${family.slug}/${variant.slug}`;
}

export { editors };
