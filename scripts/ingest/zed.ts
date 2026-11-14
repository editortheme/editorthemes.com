/**
 * Zed extensions that provide themes, read from the published extension archives.
 *
 *   node scripts/ingest/zed.ts [--min 100]
 */
import { existsSync } from "node:fs";
import { join } from "node:path";
import { parse as parseJsonc } from "jsonc-parser";
import { arg } from "./lib/args.ts";
import { CACHE, fetchBuffer, fetchJson, pool, readJson, writeJson } from "./lib/http.ts";
import { finishVariant, githubRepo, normColor, type ExtractedVariant, type SourceItem } from "./lib/palette.ts";
import { untar } from "./lib/tar.ts";

const MIN = Number(arg("min", "100"));

interface ZedExtension {
  id: string;
  name: string;
  version: string;
  description?: string;
  authors?: string[];
  repository?: string;
  published_at?: string;
  download_count: number;
  provides?: string[];
}

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}

function syntaxColor(syntax: Record<string, unknown>, ...keys: string[]): string | undefined {
  for (const k of keys) {
    const entry = syntax[k];
    if (isRecord(entry)) {
      const c = normColor(entry.color);
      if (c) return c;
    }
  }
  return undefined;
}

export function convertZedTheme(theme: Record<string, unknown>): ExtractedVariant | null {
  const style = isRecord(theme.style) ? theme.style : {};
  const c = (...keys: string[]): string | undefined => {
    for (const k of keys) {
      const v = normColor(style[k]);
      if (v) return v;
    }
    return undefined;
  };
  const syntax = isRecord(style.syntax) ? style.syntax : {};
  const players = Array.isArray(style.players) ? style.players.filter(isRecord) : [];
  const player = players[0] ?? {};
  const appearance = theme.appearance === "light" ? "light" : theme.appearance === "dark" ? "dark" : undefined;
  if (typeof theme.name !== "string") return null;

  return finishVariant({
    name: theme.name,
    activate: theme.name,
    kind: appearance,
    ui: {
      bg: c("editor.background", "background"),
      fg: c("editor.foreground", "text"),
      sidebar: c("panel.background", "surface.background", "background"),
      panel: c("surface.background", "elevated_surface.background"),
      muted: c("editor.line_number", "text.muted"),
      border: c("border", "border.variant"),
      selection: normColor(player.selection) ?? c("element.selected"),
      line: c("editor.active_line.background"),
      cursor: normColor(player.cursor),
      accent: c("text.accent", "icon.accent", "border.focused") ?? normColor(player.cursor),
      red: c("terminal.ansi.red", "error"),
      green: c("terminal.ansi.green", "created"),
      yellow: c("terminal.ansi.yellow", "warning"),
      blue: c("terminal.ansi.blue", "info"),
      magenta: c("terminal.ansi.magenta"),
      cyan: c("terminal.ansi.cyan"),
    },
    syntax: {
      comment: syntaxColor(syntax, "comment"),
      keyword: syntaxColor(syntax, "keyword"),
      string: syntaxColor(syntax, "string"),
      number: syntaxColor(syntax, "number", "constant"),
      function: syntaxColor(syntax, "function", "function.method"),
      type: syntaxColor(syntax, "type", "constructor"),
      variable: syntaxColor(syntax, "variable"),
      constant: syntaxColor(syntax, "constant", "boolean"),
      operator: syntaxColor(syntax, "operator"),
      tag: syntaxColor(syntax, "tag"),
      attribute: syntaxColor(syntax, "attribute", "property"),
      punctuation: syntaxColor(syntax, "punctuation", "punctuation.delimiter", "punctuation.bracket"),
    },
  });
}

async function main(): Promise<void> {
  const res = await fetchJson<{ data: ZedExtension[] }>("https://api.zed.dev/extensions?provides=themes&max_schema_version=100", {
    maxAgeHours: 24 * 7,
  });
  const all = res?.data ?? [];
  const picked = all.filter((e) => e.download_count >= MIN);
  console.error(`${picked.length} of ${all.length} theme extensions have at least ${MIN} downloads`);

  const results = await pool(picked, 8, "zed", async (ext): Promise<SourceItem | null> => {
    const done = join(CACHE, "zed", `${ext.id}@${ext.version}.json`);
    if (existsSync(done)) return readJson<SourceItem | null>(done);
    let item: SourceItem | null = null;
    try {
      const archive = await fetchBuffer(`https://api.zed.dev/extensions/${ext.id}/download?max_schema_version=100`, {
        cache: false,
        missingOn: [404],
      });
      const files = archive ? untar(archive, (n) => /^themes\/.+\.json$/i.test(n)) : new Map<string, Buffer>();
      const variants: ExtractedVariant[] = [];
      const seen = new Set<string>();
      for (const data of files.values()) {
        const json: unknown = parseJsonc(data.toString("utf8"), undefined, { allowTrailingComma: true });
        const themes = isRecord(json) && Array.isArray(json.themes) ? json.themes.filter(isRecord) : [];
        for (const t of themes) {
          const v = convertZedTheme(t);
          if (v && !seen.has(v.name)) {
            seen.add(v.name);
            variants.push(v);
          }
        }
      }
      if (variants.length) {
        const author = (ext.authors?.[0] ?? "").replace(/\s*<[^>]*>/, "").trim();
        item = {
          editor: "zed",
          id: ext.id,
          name: ext.name,
          author,
          description: (ext.description ?? "").trim(),
          repo: githubRepo(ext.repository),
          url: `https://zed.dev/extensions/${ext.id}`,
          count: ext.download_count,
          metric: "downloads",
          updated: ext.published_at,
          variants,
        };
      }
    } catch (e) {
      console.error(`\n${ext.id}: ${e instanceof Error ? e.message : String(e)}`);
      return null;
    }
    writeJson(done, item);
    return item;
  });

  const counts = new Map(picked.map((e) => [e.id, e.download_count]));
  const items = results.filter((r): r is SourceItem => r !== null).map((r) => ({ ...r, count: counts.get(r.id) ?? r.count }));
  writeJson(join(CACHE, "out", "zed.json"), items);
  console.error(`zed: ${items.length} extensions with ${items.reduce((n, i) => n + i.variants.length, 0)} themes`);
}

await main();
