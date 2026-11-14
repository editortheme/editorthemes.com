import type { APIRoute } from "astro";
import { editors, getFamilies } from "../../data";
import type { BrowseData, BrowseFamily } from "../../lib/browse";
import type { Pricing } from "../../lib/types";
import { packColors } from "../../lib/vars";

export const GET: APIRoute = () => {
  const order = new Map(editors.map((e, i) => [e.id, i]));
  const families = getFamilies().map((f): BrowseFamily => {
    const ids = [...new Set(f.ports.map((p) => p.editor))].sort((a, b) => (order.get(a) ?? 0) - (order.get(b) ?? 0));
    const pe: Record<string, Pricing["model"]> = {};
    for (const p of f.ports) if (pe[p.editor] === undefined) pe[p.editor] = (p.pricing ?? f.pricing).model;
    // Only the editors whose price differs from the family's need listing.
    for (const [id, model] of Object.entries(pe)) if (model === f.pricing.model) delete pe[id];
    const out: BrowseFamily = {
      s: f.slug,
      n: f.name,
      a: f.author,
      e: ids.map((id) => order.get(id) ?? 0),
      p: f.pricing.model,
      d: Math.max(0, f.variants.findIndex((v) => v.slug === f.defaultVariant)),
      v: f.variants.map((v) => [v.slug, v.name, v.kind, v.tone, packColors(v)]),
    };
    if (Object.keys(pe).length) out.pe = pe;
    if (f.featured) out.f = 1;
    if (f.tags.length) out.t = f.tags.join(" ");
    return out;
  });
  const data: BrowseData = { editors: editors.map((e) => ({ id: e.id, short: e.shortName, name: e.name })), families };
  return new Response(JSON.stringify(data), { headers: { "content-type": "application/json" } });
};
