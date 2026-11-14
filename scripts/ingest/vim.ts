/**
 * Neovim and Vim colorschemes from GitHub, found through repository topics.
 *
 * With Neovim in .cache/tools (see lib/nvim.ts), every colorscheme is loaded in a sandboxed
 * headless Neovim and its resolved highlight groups are read. Without it, Vim script schemes are
 * parsed statically (literal `hi` commands, `hi link` and simple `let` variables) and Lua
 * schemes yield metadata only.
 *
 *   node scripts/ingest/vim.ts [--min 50]
 */
import { existsSync, rmSync } from "node:fs";
import { join, posix } from "node:path";
import type { EditorId } from "../../src/lib/types.ts";
import { arg } from "./lib/args.ts";
import { CACHE, fetchBuffer, fetchJson, pool, readJson, writeJson } from "./lib/http.ts";
import { dump, nvimAvailable, stageRepo } from "./lib/nvim.ts";
import { finishVariant, normColor, type ExtractedVariant, type SourceItem } from "./lib/palette.ts";
import { untar } from "./lib/tar.ts";

const MIN = Number(arg("min", "50"));
const NVIM = nvimAvailable();
/** Colorschemes per repository loaded in Neovim; collections ship hundreds. */
const MAX_SCHEMES = 16;
const TOPICS = [
  "neovim-colorscheme",
  "neovim-theme",
  "nvim-colorscheme",
  "nvim-theme",
  "vim-colorscheme",
  "vim-theme",
  "vim-colors",
  "colorscheme language:lua",
  'colorscheme language:"vim script"',
  "neovim-colorschemes",
];

interface Repo {
  full_name: string;
  name: string;
  owner: { login: string };
  description: string | null;
  html_url: string;
  homepage: string | null;
  stargazers_count: number;
  default_branch: string;
  pushed_at: string;
  license: { spdx_id?: string } | null;
  archived: boolean;
  fork: boolean;
}

/** Repository listings go through the authenticated GitHub API (`gh auth token`) when available. */
async function token(): Promise<string | undefined> {
  if (process.env.GITHUB_TOKEN) return process.env.GITHUB_TOKEN;
  const { execFileSync } = await import("node:child_process");
  try {
    return execFileSync("gh", ["auth", "token"], { encoding: "utf8" }).trim() || undefined;
  } catch {
    return undefined;
  }
}

async function search(query: string, auth: string | undefined): Promise<Repo[]> {
  const out: Repo[] = [];
  for (let page = 1; page <= 10; page++) {
    const url = `https://api.github.com/search/repositories?q=${encodeURIComponent(`topic:${query} stars:>=${MIN}`)}&sort=stars&per_page=100&page=${page}`;
    const res = await fetchJson<{ items: Repo[] }>(url, {
      maxAgeHours: 24 * 7,
      headers: auth ? { authorization: `Bearer ${auth}` } : undefined,
    });
    const items = res?.items ?? [];
    out.push(...items);
    if (items.length < 100) break;
  }
  return out;
}

// --- Vim script -------------------------------------------------------------------------------

interface Hl {
  fg?: string;
  bg?: string;
  link?: string;
}

/** Statically evaluate the highlight commands of a Vim script colorscheme, for one 'background'. */
function parseVimScheme(text: string, background: "dark" | "light"): Map<string, Hl> {
  const groups = new Map<string, Hl>();
  const vars = new Map<string, string>();
  const lines = text.replace(/\n\s*\\/g, " ").split("\n");
  // Track `if &background ==# 'light'` blocks so each background gets its own colors.
  const stack: boolean[] = [];
  const active = () => stack.every(Boolean);

  const value = (raw: string): string | undefined => {
    const v = raw.replace(/^['"]|['"]$/g, "");
    if (/^#?[0-9a-f]{6}$/i.test(v)) return normColor(v.startsWith("#") ? v : `#${v}`);
    if (/^(none|NONE|bg|fg)$/.test(v)) return undefined;
    return vars.get(raw) ?? normColor(v);
  };

  for (const rawLine of lines) {
    const line = rawLine.replace(/^\s*"\s.*$/, "").trim();
    if (!line) continue;
    const ifBg = /^if\s+&(?:background|bg)\s*(==#?|!=#?|is#?|isnot#?)\s*['"](dark|light)['"]/.exec(line);
    if (ifBg) {
      const eq = !ifBg[1]?.startsWith("!") && !ifBg[1]?.startsWith("isnot");
      stack.push(eq ? ifBg[2] === background : ifBg[2] !== background);
      continue;
    }
    if (/^if\b/.test(line)) {
      stack.push(true);
      continue;
    }
    if (/^else\b/.test(line) && stack.length) {
      stack[stack.length - 1] = !stack[stack.length - 1];
      continue;
    }
    if (/^elseif\b/.test(line) && stack.length) {
      stack[stack.length - 1] = false;
      continue;
    }
    if (/^endif\b/.test(line)) {
      stack.pop();
      continue;
    }
    if (!active()) continue;

    const letVar = /^let\s+([sgl]:\w+)\s*=\s*['"](#?[0-9a-fA-F]{6})['"]/.exec(line);
    if (letVar?.[1] && letVar[2]) {
      const c = value(letVar[2]);
      if (c) vars.set(letVar[1], c);
      continue;
    }
    const link = /^hi(?:ghlight)?!?\s+(?:default\s+)?link\s+(\S+)\s+(\S+)/i.exec(line);
    if (link?.[1] && link[2]) {
      groups.set(link[1], { link: link[2] });
      continue;
    }
    const hi = /^hi(?:ghlight)?!?\s+(?:default\s+)?(\w[\w@.]*)\s+(.*)$/i.exec(line);
    if (hi?.[1] && hi[2]) {
      if (/^clear$/i.test(hi[1])) continue;
      const entry: Hl = { ...(groups.get(hi[1])?.link ? {} : groups.get(hi[1])) };
      for (const m of hi[2].matchAll(/\bgui(fg|bg)\s*=\s*(\S+)/gi)) {
        const c = value(m[2] ?? "");
        if (c) entry[(m[1] ?? "").toLowerCase() === "fg" ? "fg" : "bg"] = c;
      }
      if (entry.fg || entry.bg) groups.set(hi[1], entry);
    }
  }
  return groups;
}

function vimVariant(name: string, groups: Map<string, Hl>): ExtractedVariant | null {
  const get = (group: string, field: "fg" | "bg"): string | undefined => {
    let g: string | undefined = group;
    for (let i = 0; g && i < 6; i++) {
      const h = groups.get(g);
      if (!h) return undefined;
      if (h.link) {
        g = h.link;
        continue;
      }
      return h[field];
    }
    return undefined;
  };
  const fg = (...names: string[]) => names.map((n) => get(n, "fg")).find(Boolean);
  const bg = (...names: string[]) => names.map((n) => get(n, "bg")).find(Boolean);
  const normal = bg("Normal");
  if (!normal) return null;
  return finishVariant({
    name,
    activate: name,
    ui: {
      bg: normal,
      fg: fg("Normal"),
      sidebar: bg("NvimTreeNormal", "StatusLine", "LineNr", "SignColumn"),
      panel: bg("NormalFloat", "Pmenu"),
      muted: fg("LineNr"),
      border: fg("WinSeparator", "VertSplit"),
      selection: bg("Visual"),
      line: bg("CursorLine"),
      cursor: bg("Cursor") ?? fg("Cursor"),
      accent: fg("Title", "Directory", "Function"),
      red: fg("DiagnosticError", "ErrorMsg", "Error"),
      green: fg("DiffAdd", "String") ?? bg("DiffAdd"),
      yellow: fg("DiagnosticWarn", "WarningMsg", "Todo"),
      blue: fg("Function", "Identifier"),
      magenta: fg("Statement", "Keyword"),
      cyan: fg("Special", "Type"),
    },
    syntax: {
      comment: fg("@comment", "Comment"),
      keyword: fg("@keyword", "Keyword", "Statement"),
      string: fg("@string", "String"),
      number: fg("@number", "Number", "Constant"),
      function: fg("@function", "Function"),
      type: fg("@type", "Type"),
      variable: fg("@variable", "Identifier") ?? fg("Normal"),
      constant: fg("@constant", "Constant", "Boolean"),
      operator: fg("@operator", "Operator"),
      tag: fg("@tag", "htmlTag", "htmlTagName", "Tag"),
      attribute: fg("@attribute", "@tag.attribute", "htmlArg", "PreProc"),
      punctuation: fg("@punctuation.delimiter", "Delimiter"),
    },
  });
}

/** Every highlight group vimVariant reads. */
const GROUPS = [
  "Normal", "NvimTreeNormal", "StatusLine", "LineNr", "SignColumn", "NormalFloat", "Pmenu", "WinSeparator", "VertSplit",
  "Visual", "CursorLine", "Cursor", "Title", "Directory", "Function", "DiagnosticError", "ErrorMsg", "Error", "DiffAdd",
  "String", "DiagnosticWarn", "WarningMsg", "Todo", "Identifier", "Statement", "Keyword", "Special", "Type", "@comment",
  "Comment", "@keyword", "@string", "@number", "Number", "Constant", "@function", "@type", "@variable", "@constant",
  "Boolean", "@operator", "Operator", "@tag", "htmlTag", "htmlTagName", "Tag", "@attribute", "@tag.attribute", "htmlArg",
  "PreProc", "@punctuation.delimiter", "Delimiter",
];

// --- Repositories -----------------------------------------------------------------------------

const prettyName = (repo: string) =>
  repo
    .replace(/[.-]n?vim$/i, "")
    .replace(/^n?vim[-.]/i, "")
    .replace(/[-_.]+(colou?rs?(cheme)?|theme)$/i, "")
    .replace(/[-_]+/g, " ")
    .replace(/^\w/, (c) => c.toUpperCase());

async function processRepo(repo: Repo): Promise<SourceItem | null> {
  const files = untar(
    (await fetchBuffer(`https://codeload.github.com/${repo.full_name}/tar.gz/refs/heads/${repo.default_branch}`, {
      cache: false,
      missingOn: [404],
    })) ?? new Uint8Array(),
    (n) => /^[^/]+\/colors\/[^/]+\.(vim|lua)$/i.test(n) || (NVIM && /^[^/]+\/(lua|autoload)\/.+\.(vim|lua)$/i.test(n)),
  );
  const isScheme = (p: string) => /^[^/]+\/colors\/[^/]+\.(vim|lua)$/i.test(p);
  if (![...files.keys()].some(isScheme)) return null;

  const schemes = [...files.keys()].filter(isScheme).map((p) => ({ path: p, name: posix.basename(p).replace(/\.(vim|lua)$/i, "") }));
  const hasVim = [...files.entries()].some(([p, b]) => isScheme(p) && p.endsWith(".vim") && !/\blua\b|require\s*\(|luaeval|v:lua/.test(b.toString("utf8")));

  const variants: ExtractedVariant[] = [];
  const staged = NVIM ? stageRepo(repo.full_name, files) : undefined;
  const unique = [...new Map(schemes.map((s) => [s.name, s])).values()];
  for (const [i, { path, name }] of unique.entries()) {
    const text = path.endsWith(".vim") ? (files.get(path)?.toString("utf8") ?? "") : "";
    for (const bgMode of ["dark", "light"] as const) {
      let v: ExtractedVariant | null = null;
      const loaded = staged && i < MAX_SCHEMES ? await dump(staged, name, bgMode, GROUPS) : null;
      if (loaded) v = vimVariant(name, loaded.groups);
      else if (text) v = vimVariant(name, parseVimScheme(text, bgMode));
      if (!v || v.kind !== bgMode) continue;
      const sameName = variants.some((x) => x.name === v.name);
      if (sameName) v.name = `${name} (${bgMode})`;
      if (!variants.some((x) => x.ui.bg === v.ui.bg && x.syntax.keyword === v.syntax.keyword && x.syntax.string === v.syntax.string)) {
        variants.push(v);
      }
    }
  }

  if (staged) rmSync(staged, { recursive: true, force: true });

  const editors: EditorId[] = hasVim ? ["neovim", "vim"] : ["neovim"];
  return {
    editor: "neovim",
    id: repo.full_name.toLowerCase(),
    name: prettyName(repo.name),
    author: repo.owner.login,
    description: (repo.description ?? "").trim(),
    repo: repo.full_name.toLowerCase(),
    homepage: repo.homepage || undefined,
    license: repo.license?.spdx_id && repo.license.spdx_id !== "NOASSERTION" ? repo.license.spdx_id : undefined,
    url: repo.html_url,
    count: repo.stargazers_count,
    metric: "stars",
    updated: repo.pushed_at,
    activate: schemes[0]?.name,
    variants,
    alsoFor: editors.filter((e) => e !== "neovim"),
    colorschemes: [...new Set(schemes.map((s) => s.name))],
  };
}

async function main(): Promise<void> {
  const auth = await token();
  const found = new Map<string, Repo>();
  for (const topic of TOPICS) {
    for (const r of await search(topic, auth)) {
      if (!r.fork && !r.archived) found.set(r.full_name.toLowerCase(), r);
    }
  }
  const repos = [...found.values()].sort((a, b) => b.stargazers_count - a.stargazers_count);
  console.error(`${repos.length} colorscheme repositories with at least ${MIN} stars`);

  const results = await pool(repos, 8, "vim", async (repo): Promise<SourceItem | null> => {
    const done = join(CACHE, "vim", `${repo.full_name.replace("/", "__")}@${repo.pushed_at.replace(/[:]/g, "")}${NVIM ? "-nvim" : ""}.json`);
    if (existsSync(done)) return readJson<SourceItem | null>(done);
    let item: SourceItem | null = null;
    try {
      item = await processRepo(repo);
    } catch (e) {
      console.error(`\n${repo.full_name}: ${e instanceof Error ? e.message : String(e)}`);
      return null;
    }
    writeJson(done, item);
    return item;
  });

  const items = results.filter((r): r is SourceItem => r !== null);
  writeJson(join(CACHE, "out", "vim.json"), items);
  const withColors = items.filter((i) => i.variants.length).length;
  console.error(`vim: ${items.length} colorscheme repositories, ${withColors} with colors`);
}

await main();
