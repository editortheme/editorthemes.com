/**
 * VS Code Marketplace: every extension in the Themes category above an install threshold.
 * Theme files are read from the published VSIX, so the colors are what users install.
 *
 *   node scripts/ingest/vscode.ts [--min 1000]
 */
import { existsSync } from "node:fs";
import { join, posix } from "node:path";
import { unzipSync } from "fflate";
import { parse as parseJsonc } from "jsonc-parser";
import type { Pricing } from "../../src/lib/types.ts";
import { CACHE, fetchBuffer, fetchJson, pool, readJson, writeJson } from "./lib/http.ts";
import { githubRepo, type ExtractedVariant, type SourceItem } from "./lib/palette.ts";
import { convertVsCodeTheme } from "./lib/vscode-theme.ts";
import { arg } from "./lib/args.ts";

const MIN = Number(arg("min", "1000"));
const MAX_VARIANTS = 30;

interface GalleryExtension {
  publisher: { publisherName: string; displayName: string };
  extensionName: string;
  displayName: string;
  shortDescription?: string;
  lastUpdated?: string;
  versions: { version: string; files: { assetType: string; source: string }[]; properties?: { key: string; value: string }[] }[];
  statistics?: { statisticName: string; value: number }[];
  categories?: string[];
}

interface GalleryResponse {
  results: { extensions: GalleryExtension[] }[];
}

async function listAll(): Promise<GalleryExtension[]> {
  const out: GalleryExtension[] = [];
  for (let page = 1; ; page++) {
    const body = JSON.stringify({
      filters: [
        {
          criteria: [
            { filterType: 8, value: "Microsoft.VisualStudio.Code" },
            { filterType: 5, value: "Themes" },
            { filterType: 12, value: "4096" },
          ],
          pageNumber: page,
          pageSize: 1000,
          sortBy: 4,
          sortOrder: 0,
        },
      ],
      assetTypes: [],
      // 914 plus IncludeCategoryAndTags (0x4).
      flags: 918,
    });
    const res = await fetchJson<GalleryResponse>("https://marketplace.visualstudio.com/_apis/public/gallery/extensionquery", {
      method: "POST",
      body,
      headers: { Accept: "application/json;api-version=7.2-preview.1", "Content-Type": "application/json" },
      maxAgeHours: 24 * 7,
    });
    const batch = res?.results[0]?.extensions ?? [];
    out.push(...batch);
    process.stderr.write(`\rlisted ${out.length}`);
    if (batch.length < 1000) break;
  }
  process.stderr.write("\n");
  return out;
}

interface Manifest {
  name?: string;
  displayName?: string;
  description?: string;
  license?: string;
  homepage?: string;
  repository?: string | { url?: string };
  contributes?: { themes?: { label?: string; id?: string; uiTheme?: string; path?: string }[] };
}

function localize(value: string | undefined, nls: Record<string, unknown>): string | undefined {
  if (!value) return value;
  const m = /^%(.+)%$/.exec(value);
  if (!m) return value;
  const entry = nls[m[1] ?? ""];
  if (typeof entry === "string") return entry;
  if (entry && typeof entry === "object" && "message" in entry && typeof entry.message === "string") return entry.message;
  return value;
}

/** Variants and manifest data from a VSIX, or null when it has no usable color theme. */
function readVsix(zip: Uint8Array): { manifest: Manifest; variants: ExtractedVariant[] } | null {
  let files: Record<string, Uint8Array>;
  try {
    files = unzipSync(zip, {
      filter: (f) => f.name.startsWith("extension/") && /\.(json|jsonc|tmTheme|color-theme|xml|plist)$/i.test(f.name) && f.originalSize < 4_000_000,
    });
  } catch {
    return null;
  }
  const text = (p: string): string | undefined => {
    const f = files[`extension/${posix.normalize(p).replace(/^\.?\//, "")}`];
    return f ? new TextDecoder().decode(f).replace(/^﻿/, "") : undefined;
  };
  const manifestText = text("package.json");
  if (!manifestText) return null;
  const manifest = parseJsonc(manifestText) as Manifest;
  const nls = (parseJsonc(text("package.nls.json") ?? "{}") ?? {}) as Record<string, unknown>;
  const themes = manifest.contributes?.themes ?? [];
  if (themes.length === 0) return null;

  const variants: ExtractedVariant[] = [];
  for (const t of themes.slice(0, MAX_VARIANTS)) {
    if (!t.path) continue;
    const label = localize(t.label, nls) ?? t.id ?? posix.basename(t.path).replace(/\.json$/, "");
    try {
      const v = convertVsCodeTheme(text, posix.normalize(t.path), label, t.uiTheme);
      if (v) variants.push({ ...v, activate: label });
    } catch {
      // One broken theme file shouldn't drop the others.
    }
  }
  manifest.displayName = localize(manifest.displayName, nls);
  manifest.description = localize(manifest.description, nls);
  return variants.length ? { manifest, variants } : null;
}

const prop = (ext: GalleryExtension, key: string) => ext.versions[0]?.properties?.find((p) => p.key === key)?.value;
const stat = (ext: GalleryExtension, name: string) => ext.statistics?.find((s) => s.statisticName === name)?.value ?? 0;

function pricingOf(ext: GalleryExtension, id: string): Pricing | undefined {
  const p = prop(ext, "Microsoft.VisualStudio.Services.Content.Pricing");
  const url = `https://marketplace.visualstudio.com/items?itemName=${id}`;
  if (p === "Paid") return { model: "paid", price: "Paid", url };
  if (p === "Trial") return { model: "freemium", note: "Free trial", url };
  return undefined;
}

async function main(): Promise<void> {
  const all = await listAll();
  // Language and tool extensions that also bundle a theme report installs of the whole tool.
  const themeOnly = (e: GalleryExtension) => (e.categories ?? ["Themes"]).every((c) => c === "Themes" || c === "Other");
  const bundled = new Set(["ms-vscode.cpptools-themes"]);
  const picked = all.filter((e) => stat(e, "install") >= MIN && themeOnly(e) && !bundled.has(`${e.publisher.publisherName}.${e.extensionName}`.toLowerCase()));
  console.error(`${picked.length} of ${all.length} theme extensions have at least ${MIN} installs and no other categories`);

  const results = await pool(picked, 12, "vscode", async (ext): Promise<SourceItem | null> => {
    const id = `${ext.publisher.publisherName}.${ext.extensionName}`;
    const version = ext.versions[0];
    if (!version) return null;
    const done = join(CACHE, "vscode", `${id}@${version.version}.json`);
    if (existsSync(done)) return readJson<SourceItem | null>(done);

    const vsixUrl = version.files.find((f) => f.assetType === "Microsoft.VisualStudio.Services.VSIXPackage")?.source;
    let item: SourceItem | null = null;
    if (vsixUrl) {
      try {
        const zip = await fetchBuffer(vsixUrl, { cache: false, missingOn: [404] });
        const read = zip ? readVsix(zip) : null;
        if (read) {
          const repo =
            githubRepo(prop(ext, "Microsoft.VisualStudio.Services.Links.Source")) ??
            githubRepo(prop(ext, "Microsoft.VisualStudio.Services.Links.GitHub")) ??
            githubRepo(typeof read.manifest.repository === "string" ? read.manifest.repository : read.manifest.repository?.url);
          item = {
            editor: "vscode",
            id,
            name: ext.displayName || read.manifest.displayName || ext.extensionName,
            author: ext.publisher.displayName || ext.publisher.publisherName,
            description: (ext.shortDescription || read.manifest.description || "").trim(),
            repo,
            homepage: read.manifest.homepage,
            license: typeof read.manifest.license === "string" ? read.manifest.license : undefined,
            url: `https://marketplace.visualstudio.com/items?itemName=${id}`,
            count: Math.round(stat(ext, "install")),
            metric: "installs",
            updated: ext.lastUpdated,
            pricing: pricingOf(ext, id),
            variants: read.variants,
          };
        }
      } catch (e) {
        console.error(`\n${id}: ${e instanceof Error ? e.message : String(e)}`);
        return null;
      }
    }
    writeJson(done, item);
    return item;
  });

  // Install counts change daily; refresh them from the listing even for cached packages.
  const counts = new Map(picked.map((e) => [`${e.publisher.publisherName}.${e.extensionName}`, Math.round(stat(e, "install"))]));
  const items = results.filter((r): r is SourceItem => r !== null).map((r) => ({ ...r, count: counts.get(r.id) ?? r.count }));
  writeJson(join(CACHE, "out", "vscode.json"), items);
  console.error(`vscode: ${items.length} extensions with ${items.reduce((n, i) => n + i.variants.length, 0)} color themes`);
}

await main();
