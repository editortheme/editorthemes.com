/**
 * Helix: the themes bundled in helix-editor/helix (runtime/themes plus the default theme.toml).
 * Every bundled theme is a built-in, so there are no download counts; the merge step
 * attaches them to families found elsewhere, or lists them as Helix themes.
 *
 *   node scripts/ingest/helix.ts
 */
import { join } from "node:path";
import { parse as parseToml } from "smol-toml";
import { CACHE, fetchBuffer, writeJson } from "./lib/http.ts";
import { finishVariant, normColor, type ExtractedVariant, type SourceItem } from "./lib/palette.ts";
import { untar } from "./lib/tar.ts";

type Table = Record<string, unknown>;

function isRecord(v: unknown): v is Table {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}

interface Theme {
  name: string;
  data: Table;
}

/** A theme with its `inherits` chain applied: palettes and scopes merged, child wins. */
function resolve(name: string, themes: Map<string, Table>, depth = 0): Table | undefined {
  const own = themes.get(name);
  if (!own || depth > 8) return own;
  const parentName = typeof own.inherits === "string" ? own.inherits : undefined;
  const parent = parentName ? resolve(parentName, themes, depth + 1) : undefined;
  if (!parent) return own;
  const palette = { ...(isRecord(parent.palette) ? parent.palette : {}), ...(isRecord(own.palette) ? own.palette : {}) };
  return { ...parent, ...own, palette };
}

function convert(theme: Theme): ExtractedVariant | null {
  const t = theme.data;
  const palette = isRecord(t.palette) ? t.palette : {};
  const color = (v: unknown): string | undefined => {
    if (typeof v !== "string") return undefined;
    const p = palette[v];
    return normColor(typeof p === "string" ? p : v);
  };
  /** Helix falls back from "keyword.control" to "keyword" when a scope is missing. */
  const style = (scope: string): Table | undefined => {
    for (let s = scope; s; s = s.includes(".") ? s.slice(0, s.lastIndexOf(".")) : "") {
      const v = t[s];
      if (typeof v === "string") return { fg: v };
      if (isRecord(v)) return v;
    }
    return undefined;
  };
  const fg = (...scopes: string[]) => {
    for (const s of scopes) {
      const c = color(style(s)?.fg);
      if (c) return c;
    }
    return undefined;
  };
  const bg = (...scopes: string[]) => {
    for (const s of scopes) {
      const c = color(style(s)?.bg);
      if (c) return c;
    }
    return undefined;
  };

  const background = bg("ui.background");
  if (!background) return null; // uses the terminal's own background

  return finishVariant({
    name: theme.name,
    activate: theme.name,
    ui: {
      bg: background,
      fg: fg("ui.text", "variable"),
      sidebar: bg("ui.statusline", "ui.menu", "ui.popup"),
      panel: bg("ui.popup", "ui.menu", "ui.help"),
      muted: fg("ui.linenr", "comment"),
      border: fg("ui.window") ?? bg("ui.window"),
      selection: bg("ui.selection.primary", "ui.selection"),
      line: bg("ui.cursorline.primary", "ui.cursorline"),
      cursor: bg("ui.cursor.primary", "ui.cursor") ?? fg("ui.cursor.primary", "ui.cursor"),
      accent: bg("ui.statusline.insert", "ui.statusline.normal") ?? fg("ui.cursor.match", "function"),
      red: fg("error", "diff.minus"),
      green: fg("diff.plus", "string"),
      yellow: fg("warning"),
      blue: fg("info", "function"),
      magenta: fg("keyword"),
      cyan: fg("hint", "type"),
    },
    syntax: {
      comment: fg("comment"),
      keyword: fg("keyword"),
      string: fg("string"),
      number: fg("constant.numeric", "constant"),
      function: fg("function"),
      type: fg("type", "constructor"),
      variable: fg("variable"),
      constant: fg("constant.builtin", "constant"),
      operator: fg("operator"),
      tag: fg("tag"),
      attribute: fg("attribute", "variable.other.member"),
      punctuation: fg("punctuation"),
    },
  });
}

async function main(): Promise<void> {
  const archive = await fetchBuffer("https://codeload.github.com/helix-editor/helix/tar.gz/refs/heads/master", { maxAgeHours: 24 * 7 });
  if (!archive) throw new Error("could not download helix");
  const files = untar(archive, (n) => /^[^/]+\/(runtime\/themes\/[^/]+\.toml|theme\.toml)$/.test(n));

  const themes = new Map<string, Table>();
  for (const [path, data] of files) {
    const name = path.endsWith("/theme.toml") ? "default" : (path.split("/").pop() ?? "").replace(/\.toml$/, "");
    try {
      themes.set(name, parseToml(data.toString("utf8")));
    } catch (e) {
      console.error(`${name}: ${e instanceof Error ? e.message : String(e)}`);
    }
  }

  const items: SourceItem[] = [];
  for (const name of [...themes.keys()].sort()) {
    const data = resolve(name, themes);
    const v = data ? convert({ name, data }) : null;
    if (!v) continue;
    items.push({
      editor: "helix",
      id: name,
      name,
      author: "",
      description: "",
      url: `https://github.com/helix-editor/helix/blob/master/${name === "default" ? "theme.toml" : `runtime/themes/${name}.toml`}`,
      count: 0,
      metric: "stars",
      activate: name,
      variants: [v],
    });
  }
  writeJson(join(CACHE, "out", "helix.json"), items);
  console.error(`helix: ${items.length} of ${themes.size} bundled themes`);
}

await main();
