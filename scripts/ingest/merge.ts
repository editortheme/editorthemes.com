/**
 * Merge the per-source outputs in .cache/ingest/out into theme families for the site.
 *
 * Packages are grouped by normalized name or shared repository, but only when their palettes
 * agree, so two unrelated themes that share a name stay apart. Hand-written families in
 * src/data/themes take priority: they keep their variants and gain the missing editors.
 *
 *   node scripts/ingest/merge.ts
 */
import { existsSync, readFileSync } from "node:fs";
import { register } from "node:module";
import { join } from "node:path";
import { distance } from "../../src/lib/color.ts";
import type { EditorId, Port, Pricing } from "../../src/lib/types.ts";
import { arg } from "./lib/args.ts";
import { CACHE, writeJson } from "./lib/http.ts";
import type { ExtractedVariant, SourceItem } from "./lib/palette.ts";

const OUT = join(import.meta.dirname, "../../src/data/generated");
const MAX_VARIANTS = Number(arg("max-variants", "24"));
const MAX_PORTS_PER_EDITOR = 3;

/** Weighted count, so installs, downloads and stars land on one scale. */
const WEIGHT: Record<EditorId, number> = {
  vscode: 1,
  jetbrains: 0.6,
  zed: 0.5,
  sublime: 2,
  neovim: 100,
  vim: 100,
  helix: 0,
  emacs: 100,
  xcode: 100,
  visualstudio: 1,
};

// --- Names ------------------------------------------------------------------------------------

const NOISE =
  /\b(the|official|theme|themes|color|colors|colour|colours|colorscheme|colorschemes|scheme|schemes|syntax|ui|plugin|extension|pack|for|vs ?code|visual studio code|vsc|jetbrains|intellij|idea|zed|sublime|text|n?vim|neovim|helix|editor|ide)\b/g;

/** Words that carry no identity, used to compare names across marketplaces. */
export function nameKey(name: string): string {
  return name
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/\.n?vim\b/g, " ")
    .replace(/\[[^\]]*\]/g, " ")
    .replace(/[^a-z0-9]+/g, " ")
    .replace(NOISE, " ")
    .replace(/\s+/g, " ")
    .trim();
}

const compact = (key: string) => key.replace(/\s+/g, "");

/** Display name: the package name without editor and "theme" words. */
function displayName(name: string): string {
  const cleaned = name
    .replace(/\[[^\]]*\]/g, "")
    .replace(/^theme\s*-\s*/i, "")
    .replace(/\s*[-–—|:]\s*(vs ?code|visual studio code|jetbrains|intellij|zed|sublime text|sublime)\b.*$/i, "")
    .replace(/\s+for\s+(vs ?code|visual studio code|jetbrains( ides)?|intellij( idea)?|zed|sublime( text)?|neovim|vim)\b.*$/i, "")
    .replace(/\s*\((official|vs ?code|vscode)\)/gi, "")
    .replace(/\b(vs ?code|vscode)\s+/i, (m, _p, offset: number) => (offset === 0 ? m : ""))
    .replace(/\s+(colou?r\s+)?(theme|themes|scheme|schemes|colorscheme)\s*$/i, "")
    .replace(/\s+(colou?r\s+)?(theme|themes|scheme|schemes|colorscheme)\s*$/i, "")
    .replace(/\s+/g, " ")
    .trim();
  const generic = /^(dark|light|theme|themes|color|colors|default|my|new|the|best|simple|vs ?code)$/i;
  return cleaned.length >= 2 && !generic.test(cleaned) ? cleaned : name.trim();
}

function slugify(s: string): string {
  return s
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

// --- Palettes ---------------------------------------------------------------------------------

/** Perceptual distance between two variants, the same measure the site uses for related themes. */
function score(a: ExtractedVariant, b: ExtractedVariant): number {
  const s = (x: string | undefined, y: string | undefined) => (x && y ? distance(x, y) : 0.15);
  return (
    s(a.ui.bg, b.ui.bg) * 2.5 +
    s(a.ui.fg, b.ui.fg) +
    s(a.syntax.keyword, b.syntax.keyword) +
    s(a.syntax.string, b.syntax.string) +
    s(a.syntax.function, b.syntax.function) +
    s(a.syntax.type, b.syntax.type) * 0.75 +
    s(a.syntax.comment, b.syntax.comment) * 0.5
  );
}

/** Same theme, possibly ported by hand. */
const SAME_THEME = 0.45;
/** Visually the same variant: "No italics", "blurred", "solid" and similar editions. */
const SAME_VARIANT = 0.08;

function bestPair(a: ExtractedVariant[], b: ExtractedVariant[]): number {
  let best = Infinity;
  for (const x of a) for (const y of b) if (x.kind === y.kind) best = Math.min(best, score(x, y));
  return best;
}

// --- Loading ----------------------------------------------------------------------------------

interface Item extends SourceItem {
  key: string;
  weighted: number;
}

const EMAIL = /<?[\w.+-]+@[\w-]+(\.[\w-]+)+>?/g;

/** Marketplace author fields often carry an email address; the site shows only the name. */
// Long unbroken runs of letters and digits are access tokens pasted by mistake, e.g. "vsce publish -p <token>".
const TOKEN_SOURCE = String.raw`\b(?=[A-Za-z0-9]*\d)(?=[A-Za-z0-9]*[a-z])[A-Za-z0-9]{32,}\b`;
const TOKEN = new RegExp(TOKEN_SOURCE, "g");
const HAS_TOKEN = new RegExp(TOKEN_SOURCE);

function cleanAuthor(author: string): string {
  // A shell command is not a name.
  if (/\b(vsce|npx|npm|git)\s+\w+/i.test(author) || HAS_TOKEN.test(author)) return "";
  return author
    .replace(EMAIL, "")
    .replace(/<[^>]*>?|\(\s*\)/g, "")
    .replace(/\s+/g, " ")
    .replace(/^[\s,;:-]+|[\s,;:<-]+$/g, "")
    .trim();
}

/**
 * Extensions whose random publisher ID GitHub secret scanning mistakes for an access token,
 * which blocks pushing the data. Matched by name so the ID itself stays out of the source.
 */
const skipped = (i: SourceItem) => i.editor === "vscode" && i.id.endsWith(".MistyBlue") && HAS_TOKEN.test(i.id);

function load(source: string): Item[] {
  const file = join(CACHE, "out", `${source}.json`);
  if (!existsSync(file)) {
    console.error(`skipping ${source}: run scripts/ingest/${source}.ts first`);
    return [];
  }
  const items = JSON.parse(readFileSync(file, "utf8")) as SourceItem[];
  // Packages their authors marked as deprecated point people elsewhere; leave them out.
  return items
    .filter((i) => !/\bdeprecated\b/i.test(`${i.name} ${i.description.slice(0, 80)}`) && !skipped(i))
    .map((i) => ({
    ...i,
    author: cleanAuthor(i.author),
    description: i.description.replace(EMAIL, "").replace(TOKEN, "").replace(/\s+([.,;:])/g, "$1"),
    key: nameKey(i.name),
    weighted: i.count * (WEIGHT[i.editor] ?? 1),
    variants: i.variants.map((v) => ({ ...v, name: v.name.replace(/\[[^\]]*\]\s*/g, "").trim() || v.name })),
  }));
}

// --- Clustering -------------------------------------------------------------------------------

class Cluster {
  items: Item[] = [];
  constructor(first: Item) {
    this.items.push(first);
  }
  get key(): string {
    return this.primary.key;
  }
  get primary(): Item {
    return this.items.reduce((a, b) => (b.variants.length && b.weighted > a.weighted) || !a.variants.length ? b : a);
  }
  get variants(): ExtractedVariant[] {
    return this.items.flatMap((i) => i.variants);
  }
  get weighted(): number {
    return this.items.reduce((n, i) => n + i.weighted, 0);
  }
}

function cluster(items: Item[]): Cluster[] {
  const clusters: Cluster[] = [];
  const byKey = new Map<string, Cluster[]>();
  const byRepo = new Map<string, Cluster>();
  const index = (c: Cluster, item: Item) => {
    const k = compact(item.key);
    if (k) byKey.set(k, [...(byKey.get(k) ?? []).filter((x) => x !== c), c]);
    if (item.repo) byRepo.set(item.repo, c);
  };

  // Biggest packages first, so they become the anchors smaller ports attach to.
  const sorted = [...items].filter((i) => i.variants.length).sort((a, b) => b.weighted - a.weighted);
  for (const item of sorted) {
    // A shared repository only counts when names or palettes agree: some repos hold dozens of themes.
    let target = item.repo ? byRepo.get(item.repo) : undefined;
    if (target && target.key !== item.key && bestPair(item.variants, target.variants) >= SAME_THEME) target = undefined;
    if (!target) {
      const candidates = byKey.get(compact(item.key)) ?? [];
      let best = SAME_THEME;
      for (const c of candidates) {
        const d = bestPair(item.variants, c.variants);
        if (d < best) {
          best = d;
          target = c;
        }
      }
    }
    if (target) {
      target.items.push(item);
    } else {
      target = new Cluster(item);
      clusters.push(target);
    }
    index(target, item);
  }

  // Packages that only carry one scheme name (Helix "catppuccin_mocha", Vim repos without
  // readable colors) attach by name prefix or repository owner.
  const loose = items.filter((i) => !i.variants.length);
  const findByKey = (keys: string[], variants: ExtractedVariant[]): Cluster | undefined => {
    for (const k of keys) {
      const candidates = (byKey.get(k) ?? []).sort((a, b) => b.weighted - a.weighted);
      if (!variants.length) {
        if (candidates[0]) return candidates[0];
        continue;
      }
      const match = candidates.find((c) => bestPair(variants, c.variants) < SAME_THEME);
      if (match) return match;
    }
    return undefined;
  };
  const prefixes = (key: string) => {
    const words = key.split(" ").filter(Boolean);
    const out: string[] = [];
    for (let n = words.length; n >= 1; n--) out.push(words.slice(0, n).join(""));
    return out.filter((k) => k.length >= 3);
  };

  for (const item of loose) {
    const owner = item.repo?.split("/")[0];
    const keys = [...prefixes(item.key), ...(owner ? [compact(nameKey(owner))] : [])];
    const target = findByKey(keys, []);
    if (target) target.items.push(item);
  }

  // "X Dark" and "X Light" published separately by the same author are one family.
  const KIND_WORD = /\s+(dark|light|night|day|darker|lighter|dimmed)$/;
  const owner = (c: Cluster) => nameKey(c.primary.author || c.primary.repo?.split("/")[0] || "");
  const byBase = new Map<string, Cluster>();
  for (const c of [...clusters].sort((a, b) => b.weighted - a.weighted)) {
    const base = c.key.replace(KIND_WORD, "");
    if (!base || base.length < 3) continue;
    const id = `${compact(base)}|${owner(c)}`;
    const anchor = byBase.get(id);
    if (anchor && anchor !== c && owner(c)) {
      anchor.items.push(...c.items);
      clusters.splice(clusters.indexOf(c), 1);
    } else if (!anchor) {
      byBase.set(id, c);
    }
  }

  // Helix ships one file per variant; merge single-variant Helix themes into matching families.
  for (const c of [...clusters]) {
    const item = c.items[0];
    if (c.items.length !== 1 || !item || item.editor !== "helix") continue;
    const target = findByKey(prefixes(item.key).slice(1), item.variants);
    if (target && target !== c) {
      target.items.push(item);
      clusters.splice(clusters.indexOf(c), 1);
    }
  }
  // Remaining Helix-only themes with a shared prefix ("gruvbox_dark_hard", "gruvbox_light") form one family.
  const helixOnly = clusters.filter((c) => c.items.every((i) => i.editor === "helix"));
  const byPrefix = new Map<string, Cluster>();
  for (const c of helixOnly) {
    const first = c.key.split(" ")[0] ?? c.key;
    const anchor = byPrefix.get(first);
    if (anchor && anchor !== c) {
      anchor.items.push(...c.items);
      clusters.splice(clusters.indexOf(c), 1);
    } else {
      byPrefix.set(first, c);
    }
  }
  return clusters;
}

// --- Families ---------------------------------------------------------------------------------

interface OutVariant {
  slug: string;
  name: string;
  kind: "dark" | "light";
  ui: ExtractedVariant["ui"];
  syntax: ExtractedVariant["syntax"];
}

interface OutFamily {
  slug: string;
  name: string;
  author: string;
  description: string;
  repo?: string;
  homepage?: string;
  license?: string;
  popularity: number;
  pricing?: Pricing;
  updated?: string;
  defaultVariant: string;
  variants: OutVariant[];
  ports: Port[];
}

function variantLabel(name: string, family: string): string {
  const famWords = new Set(nameKey(family).split(" "));
  const rest = name
    .replace(/[_]+/g, " ")
    .split(/\s+/)
    .filter((w) => nameKey(w) !== "" && !famWords.has(nameKey(w)))
    .join(" ")
    .replace(/^[\s\-–—:|()]+|[\s\-–—:|()]+$/g, "")
    .trim();
  return rest || name;
}

function portFor(item: Item, variantNames: Record<string, string>, allVariants: boolean): Port[] {
  const names = allVariants && Object.keys(variantNames).length <= 1 ? undefined : variantNames;
  const first = Object.values(variantNames)[0] ?? item.activate;
  switch (item.editor) {
    case "vscode":
      return [{ editor: "vscode", kind: "marketplace", id: item.id, url: item.url, activate: first, variantNames: names, pricing: item.pricing }];
    case "jetbrains":
      return [{ editor: "jetbrains", kind: "plugin", id: item.id, searchName: item.name, url: item.url, activate: first, variantNames: names, pricing: item.pricing }];
    case "zed":
      return [{ editor: "zed", kind: "extension", id: item.id, searchName: item.name, url: item.url, activate: first, variantNames: names }];
    case "sublime":
      return [{ editor: "sublime", kind: "package", id: item.id, searchName: item.name, url: item.url, activate: first, variantNames: names, pricing: item.pricing }];
    case "helix":
      return [{ editor: "helix", kind: "builtin", activate: first, variantNames }];
    case "neovim": {
      const activate = first ?? item.colorschemes?.[0];
      const ports: Port[] = [{ editor: "neovim", kind: "repo", id: item.repo ?? item.id, activate, variantNames: names }];
      if (item.alsoFor?.includes("vim")) ports.push({ editor: "vim", kind: "repo", id: item.repo ?? item.id, activate, variantNames: names });
      return ports;
    }
    default:
      return [];
  }
}

/** Match colorscheme names like "tokyonight-storm" to variants like "Storm". */
function matchSchemeNames(schemes: string[], variants: OutVariant[], familyName: string): Record<string, string> {
  const out: Record<string, string> = {};
  const fam = compact(nameKey(familyName));
  for (const scheme of schemes) {
    const rest = compact(nameKey(scheme.replace(/[_-]+/g, " "))).replace(fam, "");
    const v = variants.find((x) => compact(nameKey(x.name)).replace(fam, "") === rest && !out[x.slug]);
    if (v) out[v.slug] = scheme;
  }
  return out;
}

function buildFamily(c: Cluster): OutFamily | null {
  const items = [...c.items].sort((a, b) => b.weighted - a.weighted);
  const primary = c.primary;
  const name = displayName(primary.name);

  // Variants, most popular package first, with visually identical editions folded together.
  const variants: OutVariant[] = [];
  const source = new Map<ExtractedVariant, OutVariant>();
  const slugs = new Set<string>();
  for (const item of [primary, ...items.filter((i) => i !== primary)]) {
    for (const v of item.variants) {
      let target: OutVariant | undefined;
      let best = Infinity;
      const label = compact(nameKey(variantLabel(v.name, name)));
      for (const o of variants) {
        if (o.kind !== v.kind) continue;
        const d = score(v, o);
        // Identical colors, or the same variant name from another port with small differences.
        const limit = label && compact(nameKey(variantLabel(o.name, name))) === label ? SAME_THEME : SAME_VARIANT;
        if (d < limit && d < best) {
          best = d;
          target = o;
        }
      }
      // Small clones in a cluster may install the theme, but don't define its variants.
      const defines = item === primary || (item.editor !== "helix" && item.weighted >= primary.weighted * 0.05);
      if (!target && variants.length < MAX_VARIANTS && defines) {
        const label = variantLabel(v.name, name);
        let slug = slugify(label) || slugify(v.name) || "default";
        for (let n = 2; slugs.has(slug); n++) slug = `${slugify(label) || "variant"}-${n}`;
        slugs.add(slug);
        target = { slug, name: v.name, kind: v.kind, ui: v.ui, syntax: v.syntax };
        variants.push(target);
      }
      if (target) source.set(v, target);
    }
  }
  // Helix variants that matched nothing above still belong to the family if they are close.
  for (const item of items) {
    if (item.editor !== "helix") continue;
    for (const v of item.variants) {
      if (source.has(v)) continue;
      const near = variants.filter((o) => o.kind === v.kind).sort((a, b) => score(v, a) - score(v, b))[0];
      if (near && score(v, near) < SAME_THEME / 2) source.set(v, near);
    }
  }
  const first = variants[0];
  if (!first) return null;
  // "Atom One Dark" with a light variant too is just "Atom One".
  const kinds = new Set(variants.map((v) => v.kind));
  const repo = primary.repo ?? items.find((i) => i.repo)?.repo;
  const author = primary.author || items.find((i) => i.author)?.author || repo?.split("/")[0] || "";
  // "X: Dark & Light" and "X (Dark/Light)" are just "X"; so is "X Dark" when there is a light variant too.
  const bothKinds = name.replace(/[\s:,\-–(]*\b(dark|light)\s*(&|and|\/|\+|,)\s*(dark|light)\)?\s*$/i, "").trim() || name;
  const bare = (kinds.size > 1 ? bothKinds.replace(/\s+(dark|light)$/i, "") : bothKinds).replace(/[\s:,&\-–—]+$/, "") || name;
  // "catppuccin/nvim" is Catppuccin; "Theme" or "Dark" alone says nothing, so it gets its author's name.
  const owner = repo?.split("/")[0]?.replace(/[-_]+/g, " ").replace(/^\w/, (c) => c.toUpperCase());
  const familyName =
    /^(n?vim|neovim)$/i.test(bare) && owner ? owner : /^(themes?|dark|light|colou?r ?themes?)$/i.test(bare) && author ? `${author} ${bare}` : bare;

  // Ports, per editor the most popular packages first.
  const ports: Port[] = [];
  const perEditor = new Map<EditorId, number>();
  const helixNames: Record<string, string> = {};
  for (const item of items) {
    if (item.editor === "helix") {
      for (const v of item.variants) {
        const t = source.get(v);
        if (t && !helixNames[t.slug]) helixNames[t.slug] = v.activate ?? v.name;
      }
      continue;
    }
    if ((perEditor.get(item.editor) ?? 0) >= MAX_PORTS_PER_EDITOR) continue;
    let names: Record<string, string> = {};
    for (const v of item.variants) {
      const t = source.get(v);
      if (t && !names[t.slug]) names[t.slug] = v.activate ?? v.name;
    }
    if (!item.variants.length && item.colorschemes?.length) names = matchSchemeNames(item.colorschemes, variants, name);
    const covered = Object.keys(names).length;
    const ps = portFor(item, names, covered === variants.length);
    if (!item.variants.length && !covered && ps[0]) {
      // Repo without readable colors: activate the scheme named like the repo, or the first one.
      const preferred = item.colorschemes?.find((s) => compact(nameKey(s)) === compact(item.key)) ?? item.colorschemes?.[0];
      for (const p of ps) {
        p.activate = preferred;
        p.variantNames = undefined;
      }
    }
    for (const p of ps) {
      ports.push(p);
      perEditor.set(p.editor, (perEditor.get(p.editor) ?? 0) + 1);
    }
  }
  if (Object.keys(helixNames).length) ports.push({ editor: "helix", kind: "builtin", activate: Object.values(helixNames)[0], variantNames: helixNames });
  if (!ports.length) return null;

  const description =
    [primary, ...items]
      .map((i) => i.description.replace(/\s+/g, " ").trim())
      .find((d) => d.length >= 12 && d.length <= 220 && !/^https?:/.test(d)) ?? "";
  const paid = items.find((i) => i.pricing && i.editor === primary.editor)?.pricing ?? primary.pricing;
  const updated = items.map((i) => i.updated).filter((u): u is string => !!u).sort().pop();

  return {
    slug: slugify(familyName) || slugify(primary.id),
    name: familyName,
    author,
    description,
    repo,
    homepage: primary.homepage ?? items.find((i) => i.homepage)?.homepage,
    license: items.find((i) => i.license && !HAS_TOKEN.test(i.license))?.license,
    popularity: Math.round(c.weighted),
    pricing: paid,
    updated,
    defaultVariant: first.slug,
    variants,
    ports,
  };
}

// --- Curated families -------------------------------------------------------------------------

interface CuratedRef {
  slug: string;
  name: string;
  repo?: string;
  editors: EditorId[];
  variants: { slug: string; name: string; kind: "dark" | "light"; ui: ExtractedVariant["ui"]; syntax: ExtractedVariant["syntax"] }[];
}

export interface CuratedPatch {
  popularity: number;
  ports: Port[];
}

function matchCurated(curated: CuratedRef[], families: OutFamily[]): { patches: Record<string, CuratedPatch>; rest: OutFamily[] } {
  const patches: Record<string, CuratedPatch> = {};
  const used = new Set<OutFamily>();
  for (const cf of curated) {
    const key = compact(nameKey(cf.name));
    const matches = families.filter(
      (f) =>
        !used.has(f) &&
        ((cf.repo && f.repo === cf.repo.toLowerCase()) ||
          [nameKey(f.name), nameKey(f.slug.replace(/-/g, " "))].some((k) => compact(k) === key || compact(k.replace(/\s+(dark|light|night|day)$/, "")) === key)) &&
        bestPair(cf.variants, f.variants) < SAME_THEME,
    );
    if (!matches.length) continue;
    const ports: Port[] = [];
    let popularity = 0;
    for (const f of matches) {
      used.add(f);
      popularity += f.popularity;
      for (const p of f.ports) {
        if (cf.editors.includes(p.editor) || ports.some((x) => x.editor === p.editor)) continue;
        // Re-key variant names onto the curated variants by palette.
        let variantNames: Record<string, string> | undefined;
        if (p.variantNames) {
          variantNames = {};
          for (const [slug, activate] of Object.entries(p.variantNames)) {
            const v = f.variants.find((x) => x.slug === slug);
            if (!v) continue;
            const near = cf.variants.filter((x) => x.kind === v.kind).sort((a, b) => score(v, a) - score(v, b))[0];
            if (near && score(v, near) < SAME_THEME && !variantNames[near.slug]) variantNames[near.slug] = activate;
          }
          if (!Object.keys(variantNames).length) continue;
        }
        ports.push({ ...p, variantNames });
      }
    }
    patches[cf.slug] = { popularity, ports };
  }
  return { patches, rest: families.filter((f) => !used.has(f)) };
}

async function main(): Promise<void> {
  const items = ["vscode", "jetbrains", "zed", "sublime", "helix", "vim"].flatMap(load);
  console.error(`${items.length} packages`);
  const clusters = cluster(items);
  writeJson(
    join(CACHE, "out", "clusters.json"),
    clusters
      .sort((a, b) => b.weighted - a.weighted)
      .map((c) => ({ name: displayName(c.primary.name), items: c.items.map((i) => `${i.editor} ${i.id} | ${i.name} | ${i.count} | ${i.repo ?? ""}`) })),
  );
  let families = clusters.map(buildFamily).filter((f): f is OutFamily => f !== null);

  // Curated families, read through the site's own loader.
  register("./lib/resolve-ts.ts", import.meta.url);
  const { curated: curatedFamilies } = await import("../../src/data/curated.ts");
  const curated: CuratedRef[] = curatedFamilies.map((f) => ({
    slug: f.slug,
    name: f.name,
    repo: f.repo,
    editors: [...new Set(f.ports.map((p) => p.editor))],
    variants: f.variants,
  }));
  const { patches, rest } = matchCurated(curated, families);
  families = rest;

  // Unique slugs: the more popular family keeps the plain one.
  families.sort((a, b) => b.popularity - a.popularity || a.name.localeCompare(b.name));
  const taken = new Set(curated.map((c) => c.slug));
  for (const f of families) {
    let slug = f.slug || "theme";
    if (taken.has(slug)) slug = `${slug}-${slugify(f.author) || "2"}`;
    for (let n = 2; taken.has(slug); n++) slug = `${f.slug}-${n}`;
    f.slug = slug;
    taken.add(slug);
  }

  writeJson(join(OUT, "families.json"), families);
  writeJson(join(OUT, "curated.json"), patches);
  const variantCount = families.reduce((n, f) => n + f.variants.length, 0);
  const portCount = families.reduce((n, f) => n + f.ports.length, 0);
  console.error(
    `${families.length} families, ${variantCount} variants, ${portCount} ports; ${Object.keys(patches).length} of ${curated.length} curated families matched`,
  );
}

await main();
