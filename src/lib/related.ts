import { getFamilies, hasEditor } from "../data";
import { distance } from "./color";
import type { EditorId, Family, Variant } from "./types";

export interface Match {
  family: Family;
  variant: Variant;
  score: number;
}

function score(a: Variant, b: Variant): number {
  return (
    distance(a.ui.bg, b.ui.bg) * 2.5 +
    distance(a.ui.fg, b.ui.fg) +
    distance(a.syntax.keyword, b.syntax.keyword) +
    distance(a.syntax.string, b.syntax.string) +
    distance(a.syntax.function, b.syntax.function) +
    distance(a.syntax.type, b.syntax.type) * 0.75 +
    distance(a.syntax.comment, b.syntax.comment) * 0.5
  );
}

/** Closest variant per other family, by perceptual palette distance, same appearance only. */
export function similar(family: Family, variant: Variant, options: { editor?: EditorId; limit?: number; exclude?: Set<string> } = {}): Match[] {
  const { editor, limit = 4, exclude } = options;
  const out: Match[] = [];
  for (const other of getFamilies()) {
    if (other.slug === family.slug) continue;
    if (exclude?.has(other.slug)) continue;
    if (editor && !hasEditor(other, editor)) continue;
    let best: Match | undefined;
    for (const v of other.variants) {
      if (v.kind !== variant.kind) continue;
      const s = score(variant, v);
      if (!best || s < best.score) best = { family: other, variant: v, score: s };
    }
    if (best) out.push(best);
  }
  return out.sort((a, b) => a.score - b.score).slice(0, limit);
}
