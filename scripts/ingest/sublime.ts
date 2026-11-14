/**
 * Sublime Text: Package Control packages labelled "color scheme", read from their release archives.
 *
 *   node scripts/ingest/sublime.ts [--min 1000]
 */
import { existsSync } from "node:fs";
import { join, posix } from "node:path";
import { unzipSync } from "fflate";
import { parse as parseJsonc } from "jsonc-parser";
import { arg } from "./lib/args.ts";
import { CACHE, fetchBuffer, fetchJson, pool, readJson, writeJson } from "./lib/http.ts";
import { finishVariant, githubRepo, normColor, type ExtractedVariant, type SourceItem } from "./lib/palette.ts";
import { ScopeResolver, type TmRule } from "./lib/textmate.ts";
import { parseTmTheme } from "./lib/vscode-theme.ts";

const MIN = Number(arg("min", "1000"));

interface Release {
  url: string;
  version: string;
  sublime_text?: string;
  date?: string;
}

interface ChannelPackage {
  name: string;
  description?: string;
  authors?: string[];
  homepage?: string;
  labels?: string[];
  buy?: string | null;
  releases?: Release[];
}

interface LabelPackage {
  name: string;
  unique_installs?: number;
  last_modified?: string;
  is_missing?: boolean;
}

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}

function hslToHex(h: number, s: number, l: number): string {
  const a = s * Math.min(l, 1 - l);
  const f = (n: number) => {
    const k = (n + h / 30) % 12;
    const c = l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1));
    return Math.round(c * 255)
      .toString(16)
      .padStart(2, "0");
  };
  return `#${f(0)}${f(8)}${f(4)}`;
}

/** Resolve a .sublime-color-scheme color: var(), color(… mods) (mods ignored except alpha), hsl(). */
function sublimeColor(value: unknown, vars: Record<string, unknown>, depth = 0): string | undefined {
  if (typeof value !== "string" || depth > 8) return undefined;
  let v = value.trim();
  const fn = /^color\((.*)\)$/i.exec(v);
  if (fn) {
    const inner = fn[1] ?? "";
    const base = /^(var\([^)]*\)|#[0-9a-f]+|hsla?\([^)]*\)|rgba?\([^)]*\)|[a-z]+)/i.exec(inner.trim())?.[1];
    const alpha = /alpha\(\s*([\d.]+)\s*\)/i.exec(inner)?.[1];
    const c = sublimeColor(base, vars, depth + 1);
    if (!c) return undefined;
    if (alpha === undefined) return c;
    const a = Math.round(Math.min(1, Number(alpha)) * 255)
      .toString(16)
      .padStart(2, "0");
    return normColor(`${c.slice(0, 7)}${a}`) ?? c;
  }
  const ref = /^var\(\s*([^)\s]+)\s*\)$/i.exec(v);
  if (ref) return sublimeColor(vars[ref[1] ?? ""], vars, depth + 1);
  const hsl = /^hsla?\(\s*([\d.]+)(?:deg)?[ ,]+([\d.]+)%[ ,]+([\d.]+)%/i.exec(v);
  if (hsl) v = hslToHex(Number(hsl[1]), Number(hsl[2]) / 100, Number(hsl[3]) / 100);
  return normColor(v);
}

function convertSublimeScheme(text: string, fallbackName: string): ExtractedVariant | null {
  const json: unknown = parseJsonc(text, undefined, { allowTrailingComma: true });
  if (!isRecord(json)) return null;
  const vars = isRecord(json.variables) ? json.variables : {};
  const globals = isRecord(json.globals) ? json.globals : {};
  const g = (k: string) => sublimeColor(globals[k], vars);
  const rules: TmRule[] = [
    {
      settings: {
        foreground: g("foreground"),
        background: g("background"),
        selection: g("selection"),
        lineHighlight: g("line_highlight"),
        caret: g("caret"),
      },
    },
  ];
  for (const r of Array.isArray(json.rules) ? json.rules.filter(isRecord) : []) {
    if (typeof r.scope !== "string") continue;
    const fg = sublimeColor(r.foreground, vars);
    if (fg) rules.push({ scope: r.scope.split(",").map((s) => s.trim()), settings: { foreground: fg } });
  }
  const name = typeof json.name === "string" && json.name.trim() ? json.name.trim() : fallbackName;
  return fromRules(name, rules, g("gutter"), g("gutter_foreground"));
}

function fromRules(name: string, rules: TmRule[], gutter?: string, gutterFg?: string): ExtractedVariant | null {
  const tm = new ScopeResolver(rules);
  if (!tm.globalBg || !tm.globalFg) return null;
  return finishVariant({
    name,
    activate: name,
    ui: {
      bg: tm.globalBg,
      fg: tm.globalFg,
      sidebar: gutter,
      muted: gutterFg,
      selection: tm.globalSelection,
      line: tm.globalLine,
      cursor: tm.globalCaret,
    },
    syntax: tm.syntax(),
  });
}

const baseName = (path: string) => posix.basename(path).replace(/\.(sublime-color-scheme|tmTheme)$/i, "");

function readPackage(archive: Uint8Array): ExtractedVariant[] {
  let files: Record<string, Uint8Array>;
  try {
    files = unzipSync(archive, {
      filter: (f) => /\.(sublime-color-scheme|tmTheme)$/i.test(f.name) && !/(^|\/)(tests?|\.github)\//i.test(f.name) && f.originalSize < 4_000_000,
    });
  } catch {
    return [];
  }
  const decode = (b: Uint8Array) => new TextDecoder().decode(b).replace(/^﻿/, "");
  const variants: ExtractedVariant[] = [];
  const seen = new Set<string>();
  // Prefer .sublime-color-scheme when a package ships both formats of the same scheme.
  const paths = Object.keys(files).sort((a, b) => Number(/\.tmTheme$/i.test(a)) - Number(/\.tmTheme$/i.test(b)));
  for (const path of paths) {
    const data = files[path];
    if (!data || seen.has(baseName(path).toLowerCase())) continue;
    let v: ExtractedVariant | null = null;
    try {
      if (/\.tmTheme$/i.test(path)) {
        const tm = parseTmTheme(decode(data));
        v = fromRules(tm.name?.trim() || baseName(path), tm.rules);
      } else {
        v = convertSublimeScheme(decode(data), baseName(path));
      }
    } catch {
      continue;
    }
    if (v && !variants.some((x) => x.name === v.name)) {
      seen.add(baseName(path).toLowerCase());
      variants.push(v);
    }
    if (variants.length >= 40) break;
  }
  return variants;
}

async function main(): Promise<void> {
  const [channel, label] = await Promise.all([
    fetchJson<{ packages_cache: Record<string, ChannelPackage[]> }>("https://packagecontrol.io/channel_v3.json", { maxAgeHours: 24 * 7 }),
    fetchJson<{ packages: LabelPackage[] }>("https://packagecontrol.io/browse/labels/color%20scheme.json", { maxAgeHours: 24 * 7 }),
  ]);
  const byName = new Map<string, ChannelPackage>();
  for (const list of Object.values(channel?.packages_cache ?? {})) for (const p of list) byName.set(p.name, p);

  // Packages that are mainly something else (a Markdown mode, a linter) also carry the label.
  const themeOnly = (name: string) => (byName.get(name)?.labels ?? []).every((l) => /colou?r|theme|scheme|dark|light/i.test(l));
  const listed = (label?.packages ?? []).filter((p) => !p.is_missing && (p.unique_installs ?? 0) >= MIN && themeOnly(p.name));
  console.error(`${listed.length} of ${label?.packages.length ?? 0} color scheme packages have at least ${MIN} installs`);

  const results = await pool(listed, 8, "sublime", async (lp): Promise<SourceItem | null> => {
    const pkg = byName.get(lp.name);
    const release = pkg?.releases?.find((r) => !r.sublime_text || r.sublime_text.includes("4") || r.sublime_text.startsWith(">")) ?? pkg?.releases?.[0];
    if (!pkg || !release) return null;
    const safe = lp.name.replace(/[^a-z0-9]+/gi, "-");
    const done = join(CACHE, "sublime", `${safe}@${release.version}.json`);
    if (existsSync(done)) return readJson<SourceItem | null>(done);

    let item: SourceItem | null = null;
    try {
      const archive = await fetchBuffer(release.url, { cache: false, missingOn: [404, 410] });
      const variants = archive ? readPackage(archive) : [];
      if (variants.length) {
        item = {
          editor: "sublime",
          id: lp.name,
          name: lp.name,
          author: pkg.authors?.[0] ?? "",
          description: (pkg.description ?? "").trim(),
          repo: githubRepo(pkg.homepage) ?? githubRepo(release.url.replace("codeload.github.com", "github.com")),
          homepage: pkg.homepage,
          url: `https://packagecontrol.io/packages/${encodeURIComponent(lp.name)}`,
          count: lp.unique_installs ?? 0,
          metric: "installs",
          updated: lp.last_modified,
          pricing: pkg.buy ? { model: "freemium", note: "Paid edition available", url: pkg.buy } : undefined,
          variants,
        };
      }
    } catch (e) {
      console.error(`\n${lp.name}: ${e instanceof Error ? e.message : String(e)}`);
      return null;
    }
    writeJson(done, item);
    return item;
  });

  const counts = new Map(listed.map((p) => [p.name, p.unique_installs ?? 0]));
  const items = results.filter((r): r is SourceItem => r !== null).map((r) => ({ ...r, count: counts.get(r.id) ?? r.count }));
  writeJson(join(CACHE, "out", "sublime.json"), items);
  console.error(`sublime: ${items.length} packages with ${items.reduce((n, i) => n + i.variants.length, 0)} color schemes`);
}

await main();
