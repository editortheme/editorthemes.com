/**
 * JetBrains Marketplace: plugins tagged Theme, plus those found by searching "theme" and
 * "color scheme" (many themes are tagged only User Interface). Colors come from the editor
 * schemes and *.theme.json files inside the plugin jars; plugins without either are skipped.
 *
 *   node scripts/ingest/jetbrains.ts [--min 200]
 */
import { existsSync } from "node:fs";
import { join, posix } from "node:path";
import { unzipSync } from "fflate";
import { parse as parseJsonc } from "jsonc-parser";
import type { Pricing } from "../../src/lib/types.ts";
import { arg } from "./lib/args.ts";
import { CACHE, fetchBuffer, fetchJson, pool, readJson, writeJson } from "./lib/http.ts";
import { parseScheme, schemeColors, schemeKind } from "./lib/jetbrains-scheme.ts";
import { finishVariant, githubRepo, normColor, type ExtractedVariant, type SourceItem } from "./lib/palette.ts";

const MIN = Number(arg("min", "200"));
const API = "https://plugins.jetbrains.com";

interface ListedPlugin {
  id: number;
  xmlId: string;
  link: string;
  name: string;
  preview?: string;
  downloads: number;
  pricingModel?: string;
  cdate?: number;
  vendor?: { name?: string };
}

interface PluginDetail {
  name: string;
  description?: string;
  preview?: string;
  vendor?: { name?: string; publicName?: string };
  urls?: { sourceCodeUrl?: string; licenseUrl?: string; url?: string };
}

interface Update {
  file: string;
  version: string;
  id: number;
}

const QUERIES = ["tags=Theme", "search=theme", "search=color%20scheme", "search=colour%20scheme"];

/** The API serves at most 20 results a page. */
async function listAll(): Promise<ListedPlugin[]> {
  const out = new Map<number, ListedPlugin>();
  for (const query of QUERIES) {
    for (let offset = 0; ; offset += 20) {
      const res = await fetchJson<{ plugins: ListedPlugin[] }>(`${API}/api/searchPlugins?${query}&max=20&offset=${offset}&orderBy=downloads`, {
        maxAgeHours: 24 * 7,
      });
      const batch = res?.plugins ?? [];
      // Search hits without the Theme tag include language plugins that bundle a scheme.
      const keep = query.startsWith("tags=") ? batch : batch.filter((p) => /theme|scheme|colou?r|dark|light/i.test(p.name));
      for (const p of keep) out.set(p.id, p);
      if (batch.length < 20) break;
    }
  }
  return [...out.values()].sort((a, b) => b.downloads - a.downloads);
}

const decode = (b: Uint8Array) => new TextDecoder().decode(b).replace(/^﻿/, "");

/** All files of a plugin, with nested jars unpacked, keyed by their path inside the jar. */
function pluginFiles(archive: Uint8Array): Map<string, string> {
  const out = new Map<string, string>();
  const wanted = (name: string) => /\.(xml|icls|json|jar)$/i.test(name) && !/\.class$/.test(name);
  const addZip = (zip: Uint8Array, depth: number) => {
    let files: Record<string, Uint8Array>;
    try {
      files = unzipSync(zip, { filter: (f) => wanted(f.name) && f.originalSize < 8_000_000 });
    } catch {
      return;
    }
    for (const [name, data] of Object.entries(files)) {
      if (/\.jar$/i.test(name)) {
        if (depth < 1) addZip(data, depth + 1);
      } else {
        out.set(`/${name}`, decode(data));
      }
    }
  };
  // A plugin is either a single jar or a zip of jars; both are zip files.
  addZip(archive, 0);
  return out;
}

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}

/** Look up a UI key such as "Tree.background" in a theme.json "ui" block, resolving named colors. */
function uiColor(theme: Record<string, unknown>, keys: string[]): string | undefined {
  const named = isRecord(theme.colors) ? theme.colors : {};
  const ui = isRecord(theme.ui) ? theme.ui : {};
  const resolve = (v: unknown): string | undefined => {
    if (isRecord(v)) v = v["os.default"] ?? Object.values(v)[0];
    if (typeof v !== "string") return undefined;
    const ref = named[v];
    return normColor(typeof ref === "string" ? ref : v);
  };
  for (const key of keys) {
    if (key in ui) return resolve(ui[key]);
    const dot = key.indexOf(".");
    if (dot > 0) {
      const group = ui[key.slice(0, dot)];
      if (isRecord(group) && key.slice(dot + 1) in group) return resolve(group[key.slice(dot + 1)]);
    }
  }
  return undefined;
}

function findFile(files: Map<string, string>, path: string): string | undefined {
  const p = path.startsWith("/") ? path : `/${path}`;
  return files.get(p) ?? files.get(`${p}.xml`) ?? files.get(`${p}.icls`);
}

function readPlugin(files: Map<string, string>): ExtractedVariant[] {
  const pluginXml = files.get("/META-INF/plugin.xml") ?? "";
  const providers = [...pluginXml.matchAll(/<themeProvider\b[^>]*\bpath="([^"]+)"/g)].map((m) => m[1] ?? "");
  const bundled = [...pluginXml.matchAll(/<bundledColorScheme\b[^>]*\bpath="([^"]+)"/g)].map((m) => m[1] ?? "");

  const variants: ExtractedVariant[] = [];
  const usedSchemes = new Set<string>();

  for (const path of providers) {
    const text = findFile(files, path);
    if (!text) continue;
    const theme: unknown = parseJsonc(text, undefined, { allowTrailingComma: true });
    if (!isRecord(theme) || typeof theme.editorScheme !== "string") continue;
    const schemeText = findFile(files, theme.editorScheme);
    const scheme = schemeText ? parseScheme(schemeText) : null;
    if (!scheme) continue;
    usedSchemes.add(theme.editorScheme.replace(/^\//, "").replace(/\.(xml|icls)$/, ""));
    const kind = schemeKind(scheme, typeof theme.dark === "boolean" ? theme.dark : undefined);
    const { ui, syntax } = schemeColors(scheme, kind);
    const v = finishVariant({
      name: typeof theme.name === "string" ? theme.name : scheme.name ?? posix.basename(path),
      kind,
      ui: {
        ...ui,
        sidebar: uiColor(theme, ["Tree.background", "ToolWindow.background", "Panel.background", "*.background"]) ?? ui.sidebar,
        panel: uiColor(theme, ["Panel.background", "*.background"]),
        border: uiColor(theme, ["OnePixelDivider.background", "Borders.color", "*.borderColor"]),
        accent: uiColor(theme, ["Component.focusColor", "ProgressBar.progressColor", "Button.default.startBackground", "Link.activeForeground"]),
      },
      syntax,
    });
    if (v) variants.push(v);
  }

  // Plugins that only ship editor color schemes.
  for (const path of bundled) {
    const key = path.replace(/^\//, "").replace(/\.(xml|icls)$/, "");
    if (usedSchemes.has(key)) continue;
    const text = findFile(files, path);
    const scheme = text ? parseScheme(text) : null;
    if (!scheme) continue;
    const kind = schemeKind(scheme);
    const { ui, syntax } = schemeColors(scheme, kind);
    const v = finishVariant({ name: scheme.name ?? posix.basename(path), kind, ui, syntax });
    if (v && !variants.some((x) => x.name === v.name)) variants.push(v);
  }
  return variants;
}

function strip(html: string | undefined): string {
  return (html ?? "")
    .replace(/<[^>]+>/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, " ")
    .trim();
}

function firstSentence(text: string): string {
  const m = /^(.{20,200}?[.!])(\s|$)/.exec(text);
  return (m?.[1] ?? text.slice(0, 160)).trim();
}

interface Prices {
  currency?: { symbol?: string; prefixSymbol?: boolean };
  pluginInfo?: {
    personal?: {
      perpetual?: { price?: string };
      annual?: { firstYear?: { price?: string } };
      monthly?: { firstYear?: { price?: string } };
    };
  };
}

/** The personal license price as shown on the plugin's pricing page, in US dollars: "$29", "$10/year". */
async function priceOf(id: number): Promise<string | undefined> {
  const res = await fetchJson<Prices>(`${API}/api/marketplace/plugin/${id}/prices?countryCode=US`, { maxAgeHours: 24 * 7, missingOn: [400, 404] });
  const symbol = res?.currency?.symbol ?? "$";
  const money = (v?: string) => (v ? `${symbol}${v.replace(/\.00$/, "")}` : undefined);
  const personal = res?.pluginInfo?.personal;
  const perpetual = money(personal?.perpetual?.price);
  if (perpetual) return perpetual;
  const annual = money(personal?.annual?.firstYear?.price);
  if (annual) return `${annual}/year`;
  const monthly = money(personal?.monthly?.firstYear?.price);
  return monthly ? `${monthly}/month` : undefined;
}

async function pricingOf(p: ListedPlugin): Promise<Pricing | undefined> {
  if (p.pricingModel !== "PAID" && p.pricingModel !== "FREEMIUM") return undefined;
  const url = `${API}${p.link}/pricing`;
  const price = await priceOf(p.id);
  if (p.pricingModel === "PAID") return { model: "paid", price: price ?? "Paid", url };
  return { model: "freemium", note: price ? `Free, paid features from ${price}` : "Free with paid features", url };
}

async function main(): Promise<void> {
  const all = await listAll();
  const picked = all.filter((p) => p.downloads >= MIN);
  console.error(`${picked.length} of ${all.length} candidate plugins have at least ${MIN} downloads`);

  const results = await pool(picked, 8, "jetbrains", async (p): Promise<SourceItem | null> => {
    const updates = await fetchJson<Update[]>(`${API}/api/plugins/${p.id}/updates?size=1`, { maxAgeHours: 24 * 7, missingOn: [404] });
    const update = updates?.[0];
    if (!update) return null;
    const done = join(CACHE, "jetbrains", `${p.id}@${update.version}.json`);
    if (existsSync(done)) return readJson<SourceItem | null>(done);

    let item: SourceItem | null = null;
    try {
      const [archive, detail] = await Promise.all([
        fetchBuffer(`${API}/files/${update.file}`, { cache: false, missingOn: [404] }),
        fetchJson<PluginDetail>(`${API}/api/plugins/${p.id}`, { missingOn: [404] }),
      ]);
      const variants = archive ? readPlugin(pluginFiles(archive)) : [];
      if (variants.length) {
        const description = firstSentence(strip(detail?.preview ?? p.preview ?? detail?.description));
        item = {
          editor: "jetbrains",
          id: String(p.id),
          name: p.name,
          author: detail?.vendor?.publicName ?? detail?.vendor?.name ?? p.vendor?.name ?? "",
          description,
          repo: githubRepo(detail?.urls?.sourceCodeUrl),
          homepage: detail?.urls?.url || undefined,
          url: `${API}${p.link}`,
          count: p.downloads,
          metric: "downloads",
          updated: p.cdate ? new Date(p.cdate).toISOString() : undefined,
          variants,
        };
      }
    } catch (e) {
      console.error(`\n${p.name}: ${e instanceof Error ? e.message : String(e)}`);
      return null;
    }
    writeJson(done, item);
    return item;
  });

  // Prices change without a new plugin version, so they are looked up outside the per-version cache.
  const byId = new Map(picked.map((p) => [String(p.id), p]));
  const items: SourceItem[] = [];
  for (const r of results) {
    if (!r) continue;
    const listed = byId.get(r.id);
    items.push({ ...r, count: listed?.downloads ?? r.count, pricing: listed ? await pricingOf(listed) : r.pricing });
  }
  writeJson(join(CACHE, "out", "jetbrains.json"), items);
  console.error(`jetbrains: ${items.length} plugins with ${items.reduce((n, i) => n + i.variants.length, 0)} color schemes`);
}

await main();
