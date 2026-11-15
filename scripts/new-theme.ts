/**
 * Start a new hand-curated theme from the theme files you already have.
 *
 *   pnpm new-theme "Theme name" <file or URL>... [--author "Name"] [--repo https://github.com/owner/repo] [--slug slug]
 *
 * Each file becomes one variant. Supported: VS Code color themes (.json), TextMate and
 * Sublime Text themes (.tmTheme) and JetBrains color schemes (.icls, .xml). The script
 * writes src/data/themes/<slug>.ts and registers it in src/data/curated.ts; you then fill in
 * the description and the editors it can be installed in.
 */
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { basename, join, resolve } from "node:path";
import { parse as parseJsonc } from "jsonc-parser";
import { arg } from "./ingest/lib/args.ts";
import { parseScheme, schemeColors, schemeKind } from "./ingest/lib/jetbrains-scheme.ts";
import { finishVariant, type ExtractedVariant } from "./ingest/lib/palette.ts";
import { convertVsCodeTheme, parseTmTheme } from "./ingest/lib/vscode-theme.ts";

const ROOT = join(import.meta.dirname, "..");
const THEMES = join(ROOT, "src", "data", "themes");
const CURATED = join(ROOT, "src", "data", "curated.ts");

const USAGE = `Usage: pnpm new-theme "Theme name" <file or URL>... [--author "Name"] [--repo https://github.com/owner/repo] [--slug slug]

Each file becomes one variant. Supported: VS Code themes (.json), TextMate and Sublime
Text themes (.tmTheme), JetBrains color schemes (.icls, .xml). The slug defaults to the
name; pass --slug to replace a theme that is already on the site.`;

function fail(message: string): never {
  console.error(`${message}\n\n${USAGE}`);
  process.exit(1);
}

const slugify = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^\w\s-]/g, "")
    .trim()
    .replace(/[\s_]+/g, "-")
    .replace(/-+/g, "-");

const identifier = (slug: string) => {
  const id = slug.replace(/-(\w)/g, (_, c: string) => c.toUpperCase());
  return /^\d/.test(id) ? `theme${id}` : id;
};

/** Positional arguments, skipping `--name value` pairs. */
function positional(): string[] {
  const out: string[] = [];
  const argv = process.argv.slice(2);
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i] ?? "";
    if (a.startsWith("--")) i++;
    else out.push(a);
  }
  return out;
}

async function readSource(source: string): Promise<{ text: string; load: (path: string) => string | undefined }> {
  if (/^https?:\/\//.test(source)) {
    // GitHub page links are turned into links to the raw file.
    const url = source.replace(/^https:\/\/github\.com\/([^/]+)\/([^/]+)\/blob\//, "https://raw.githubusercontent.com/$1/$2/");
    const res = await fetch(url, { headers: { "user-agent": "editorthemes-new-theme/1.0 (+https://editorthemes.com)" } });
    if (!res.ok) fail(`Could not download ${source}: HTTP ${res.status}`);
    const text = await res.text();
    return { text, load: (path) => (path === source ? text : undefined) };
  }
  const path = resolve(source);
  if (!existsSync(path)) fail(`File not found: ${source}`);
  const text = readFileSync(path, "utf8");
  // VS Code themes can include other files; their paths come relative to the working directory.
  const load = (p: string) => (existsSync(resolve(p)) ? readFileSync(resolve(p), "utf8") : undefined);
  return { text, load };
}

function nameFromJson(text: string): string | undefined {
  const json: unknown = parseJsonc(text, undefined, { allowTrailingComma: true });
  if (typeof json === "object" && json !== null && "name" in json && typeof json.name === "string") return json.name;
  return undefined;
}

async function convert(source: string): Promise<ExtractedVariant> {
  const { text, load } = await readSource(source);
  const fallbackName = basename(source).replace(/\.[^.]+$/, "").replace(/[-_]+/g, " ");
  const trimmed = text.trimStart();
  let variant: ExtractedVariant | null = null;

  if (/<scheme\b/.test(trimmed.slice(0, 2000))) {
    const scheme = parseScheme(text);
    if (scheme) {
      const kind = schemeKind(scheme);
      const { ui, syntax } = schemeColors(scheme, kind);
      variant = finishVariant({ name: scheme.name ?? fallbackName, kind, ui, syntax });
    }
  } else {
    const name = trimmed.startsWith("<") ? parseTmTheme(text).name : nameFromJson(text);
    variant = convertVsCodeTheme(load, source, name ?? fallbackName);
  }
  if (!variant) fail(`Could not read usable colors from ${source}. Is it a color theme file?`);
  return variant;
}

const q = (s: string) => JSON.stringify(s);

/** `key: "value"` pairs, six to a line, in the style of the existing theme files. */
function colors(record: Record<string, string>, indent: string): string {
  const pairs = Object.entries(record).map(([k, v]) => `${k}: ${q(v)}`);
  const lines: string[] = [];
  for (let i = 0; i < pairs.length; i += 6) lines.push(`${indent}${pairs.slice(i, i + 6).join(", ")},`);
  return lines.join("\n");
}

function source(input: {
  slug: string;
  name: string;
  author: string;
  repo?: string;
  variants: { slug: string; v: ExtractedVariant }[];
}): string {
  const variants = input.variants
    .map(
      ({ slug, v }) => `    {
      slug: ${q(slug)},
      name: ${q(v.name)},
      kind: ${q(v.kind)},
      ui: {
${colors(v.ui, "        ")}
      },
      syntax: {
${colors({ ...v.syntax }, "        ")}
      },
    },`,
    )
    .join("\n");

  return `import { defineFamily } from "../define";
import { vscode } from "../ports";

export default defineFamily({
  slug: ${q(input.slug)},
  name: ${q(input.name)},
  author: ${q(input.author)},
  // One sentence about what makes this theme different. No marketing slogans.
  description: "",
  ${input.repo ? `repo: ${q(input.repo)},` : `// repo: "https://github.com/owner/repo",`}
  // license: "MIT",
  // Shown in the theme's tags. Use a few plain words, such as "warm", "low contrast", "pastel".
  tags: [],
  // Rough popularity from 0 to 100. The marketplaces' real install counts replace it when the theme is listed there.
  popularity: 10,
  defaultVariant: ${q(input.variants[0]?.slug ?? "")},
  variants: [
${variants}
  ],
  // Where people can install it, one entry per editor. See CONTRIBUTING.md for every helper, for example:
  //   vscode("publisher.extension-id"), jetbrains("Plugin name"), zed("Extension name"),
  //   neovim("owner/repo", "colorscheme-name"), vim("owner/repo", "colorscheme-name"),
  //   sublime("Package Control name"), helix({ "variant-slug": "helix_theme_name" }),
  //   emacs("owner/repo", "theme-name"), xcode("owner/repo"), visualStudio("owner/repo")
  ports: [vscode("publisher.extension-id")],
});
`;
}

function register(ident: string, slug: string): void {
  let text = readFileSync(CURATED, "utf8");
  const importLine = `import ${ident} from "./themes/${slug}";\n`;
  const marker = "\n/** Hand-written families";
  const end = "\n];";
  if (!text.includes(marker) || !text.trimEnd().endsWith("];")) fail("Could not find where to register the theme in src/data/curated.ts");
  text = text.replace(marker, `${importLine}${marker}`);
  const at = text.lastIndexOf(end);
  text = `${text.slice(0, at)}\n  ${ident},${text.slice(at)}`;
  writeFileSync(CURATED, text);
}

async function main(): Promise<void> {
  const [name, ...files] = positional();
  if (!name || !files.length) fail("Give the theme's name and at least one theme file.");

  const slug = slugify(arg("slug", "") || name);
  if (!slug) fail(`"${name}" doesn't make a usable URL slug.`);
  const file = join(THEMES, `${slug}.ts`);
  if (existsSync(file)) fail(`src/data/themes/${slug}.ts already exists.`);
  if (readFileSync(CURATED, "utf8").includes(`./themes/${slug}"`)) fail(`A theme with the slug "${slug}" is already registered.`);

  const used = new Set<string>();
  const variants: { slug: string; v: ExtractedVariant }[] = [];
  for (const f of files) {
    const v = await convert(f);
    let vslug = slugify(v.name) || `${slug}-${v.kind}`;
    for (let n = 2; used.has(vslug); n++) vslug = `${slugify(v.name)}-${n}`;
    used.add(vslug);
    variants.push({ slug: vslug, v });
  }

  const repo = arg("repo", "") || undefined;
  writeFileSync(file, source({ slug, name, author: arg("author", "TODO"), repo, variants }));
  register(identifier(slug), slug);

  console.log(`Created src/data/themes/${slug}.ts with ${variants.length} variant${variants.length === 1 ? "" : "s"}:`);
  for (const { slug: s, v } of variants) console.log(`  ${s} (${v.kind}, background ${v.ui.bg})`);
  console.log(`
Next:
  1. Open src/data/themes/${slug}.ts and fill in the description, author, repo and ports.
  2. Run pnpm dev and open http://localhost:4321/themes/${slug} to check the preview.
  3. Run pnpm check-themes and pnpm check, then open a pull request.`);
}

await main();
