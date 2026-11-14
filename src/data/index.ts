import type { Editor, EditorId, Family, Port, Variant } from "../lib/types";
import { editors } from "./editors";
import ayu from "./themes/ayu";
import catppuccin from "./themes/catppuccin";
import {
  bluloco,
  cobalt2,
  helixDefault,
  horizon,
  modus,
  moonfly,
  moonlight,
  nightfly,
  oxocarbon,
  panda,
  poimandres,
  shadesOfPurple,
  sonokai,
  synthwave,
  tomorrow,
  vesper,
  zenburn,
} from "./themes/community";
import dracula from "./themes/dracula";
import draculaPro from "./themes/dracula-pro";
import { jetbrainsDefaults, mariana, vscodeDefaults, xcodeDefaults } from "./themes/editor-defaults";
import everforest from "./themes/everforest";
import github from "./themes/github";
import gruvbox from "./themes/gruvbox";
import kanagawa from "./themes/kanagawa";
import material from "./themes/material";
import monokaiPro from "./themes/monokai-pro";
import nightOwl from "./themes/night-owl";
import nightfox from "./themes/nightfox";
import nord from "./themes/nord";
import one from "./themes/one";
import rosePine from "./themes/rose-pine";
import solarized from "./themes/solarized";
import tokyoNight from "./themes/tokyo-night";

const all: Family[] = [
  catppuccin, tokyoNight, rosePine, gruvbox, kanagawa, nightfox, github, ayu, dracula, draculaPro, nord, one, solarized,
  everforest, nightOwl, monokaiPro, material, jetbrainsDefaults, vscodeDefaults, xcodeDefaults, mariana, synthwave,
  shadesOfPurple, cobalt2, oxocarbon, poimandres, vesper, horizon, zenburn, tomorrow, sonokai, nightfly, moonfly,
  moonlight, bluloco, panda, helixDefault, modus,
];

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

export function variantUrl(family: Family, variant: Variant): string {
  return variant.slug === family.defaultVariant ? `/themes/${family.slug}` : `/themes/${family.slug}/${variant.slug}`;
}

export { editors };
