import { getFamilies } from "../data";
import { oklab } from "./color";
import type { EditorId, Family, Variant } from "./types";

export interface Match {
  family: Family;
  variant: Variant;
  score: number;
}

/** Colors compared, with their weights. The background matters most. */
const KEYS: [(v: Variant) => string, number][] = [
  [(v) => v.ui.bg, 2.5],
  [(v) => v.ui.fg, 1],
  [(v) => v.syntax.keyword, 1],
  [(v) => v.syntax.string, 1],
  [(v) => v.syntax.function, 1],
  [(v) => v.syntax.type, 0.75],
  [(v) => v.syntax.comment, 0.5],
];

const DIMS = KEYS.length * 3;

interface Index {
  variants: { family: number; variant: Variant; dark: boolean }[];
  vectors: Float64Array;
  editors: Set<EditorId>[];
}

let index: Index | undefined;
const vectorCache = new WeakMap<Variant, Float64Array>();

function vector(v: Variant): Float64Array {
  let out = vectorCache.get(v);
  if (out) return out;
  out = new Float64Array(DIMS);
  KEYS.forEach(([get], i) => out?.set(oklab(get(v)), i * 3));
  vectorCache.set(v, out);
  return out;
}

/** Lab vectors of every variant, computed once per build. */
function getIndex(): Index {
  if (index) return index;
  const families = getFamilies();
  const variants: Index["variants"] = [];
  families.forEach((f, i) => {
    for (const v of f.variants) variants.push({ family: i, variant: v, dark: v.kind === "dark" });
  });
  const vectors = new Float64Array(variants.length * DIMS);
  variants.forEach((e, i) => vectors.set(vector(e.variant), i * DIMS));
  index = { variants, vectors, editors: families.map((f) => new Set(f.ports.map((p) => p.editor))) };
  return index;
}

function score(a: Float64Array, all: Float64Array, offset: number): number {
  let total = 0;
  for (let k = 0; k < KEYS.length; k++) {
    const o = k * 3;
    const dl = (a[o] ?? 0) - (all[offset + o] ?? 0);
    const da = (a[o + 1] ?? 0) - (all[offset + o + 1] ?? 0);
    const db = (a[o + 2] ?? 0) - (all[offset + o + 2] ?? 0);
    total += Math.sqrt(dl * dl + da * da + db * db) * (KEYS[k]?.[1] ?? 1);
  }
  return total;
}

/**
 * The closest variant of every other family with the same appearance, by perceptual palette
 * distance: overall, and per editor for the given editors. One pass over all variants.
 */
export function related(family: Family, variant: Variant, editors: EditorId[], limits: { perEditor: number; across: number }): { perEditor: Map<EditorId, Match[]>; across: Match[] } {
  const { variants, vectors, editors: familyEditors } = getIndex();
  const families = getFamilies();
  const target = vector(variant);
  const dark = variant.kind === "dark";
  const best = new Map<number, { i: number; s: number }>();
  for (let i = 0; i < variants.length; i++) {
    const e = variants[i];
    if (!e || e.dark !== dark || families[e.family] === family) continue;
    const s = score(target, vectors, i * DIMS);
    const prev = best.get(e.family);
    if (!prev || s < prev.s) best.set(e.family, { i, s });
  }
  const ranked = [...best.entries()].sort((a, b) => a[1].s - b[1].s);
  const toMatch = ([f, { i, s }]: [number, { i: number; s: number }]): Match | null => {
    const fam = families[f];
    const v = variants[i]?.variant;
    return fam && v ? { family: fam, variant: v, score: s } : null;
  };
  const present = (m: Match | null): m is Match => m !== null;

  const perEditor = new Map<EditorId, Match[]>();
  for (const id of editors) {
    const list: Match[] = [];
    for (const entry of ranked) {
      if (list.length >= limits.perEditor) break;
      if (!familyEditors[entry[0]]?.has(id)) continue;
      const m = toMatch(entry);
      if (m) list.push(m);
    }
    perEditor.set(id, list);
  }
  return { perEditor, across: ranked.slice(0, limits.across).map(toMatch).filter(present) };
}
