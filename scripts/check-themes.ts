/**
 * Check the hand-curated themes for mistakes that the type checker can't catch:
 * leftover placeholders, missing install details, unreadable colors and duplicate slugs.
 *
 *   pnpm check-themes
 */
import { register } from "node:module";

register("./ingest/lib/resolve-ts.ts", import.meta.url);
const { curated } = await import("../src/data/curated.ts");
const { TERMINAL_THEMES_URL, terminalThemes } = await import("../src/data/terminal-themes.ts");
const { contrast, isHex } = await import("../src/lib/color.ts");

const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const PLACEHOLDER = /^(todo|tbd|publisher\.extension-id|owner\/repo)$/i;
const problems: string[] = [];
const seen = new Set<string>();

for (const f of curated) {
  const p = (message: string) => problems.push(`${f.slug}: ${message}`);

  if (!SLUG.test(f.slug)) p(`slug must be lowercase words joined by hyphens`);
  if (seen.has(f.slug)) p(`another theme already uses this slug`);
  seen.add(f.slug);

  if (!f.name.trim()) p(`name is empty`);
  if (!f.author.trim() || PLACEHOLDER.test(f.author.trim())) p(`author is missing`);
  if (!f.description.trim()) p(`description is empty`);
  if (f.repo && !/^https:\/\//.test(f.repo)) p(`repo should be a full https:// URL`);
  if (f.popularity < 0 || f.popularity > 100) p(`popularity should be between 0 and 100`);

  for (const v of f.variants) {
    const colors = { ...v.ui, ...v.syntax };
    for (const [key, value] of Object.entries(colors)) {
      if (!isHex(value)) p(`variant ${v.slug}: ${key} "${value}" is not a hex color`);
    }
    const c = contrast(v.ui.bg, v.ui.fg);
    if (c < 3) p(`variant ${v.slug}: text and background contrast is only ${c.toFixed(1)}:1; check bg and fg`);
  }

  if (!f.ports.length) p(`add at least one editor under ports`);
  for (const port of f.ports) {
    const where = `${port.editor} port`;
    for (const value of [port.id, port.searchName, port.activate]) {
      if (value && PLACEHOLDER.test(value)) p(`${where} still has the placeholder "${value}"`);
    }
    // A port with its own download link, like a paid theme, doesn't need a GitHub repo.
    const needsRepo = port.kind === "repo" && !port.url;
    if (needsRepo && !port.id) p(`${where} needs the GitHub "owner/repo"`);
    if (needsRepo && port.id && !/^[\w.-]+\/[\w.-]+$/.test(port.id)) p(`${where}: "${port.id}" should look like "owner/repo"`);
    if ((port.editor === "neovim" || port.editor === "vim" || port.editor === "emacs") && !port.activate) {
      p(`${where} needs the name used to activate it, such as the :colorscheme name`);
    }
    if (port.kind === "marketplace" && !port.id && !port.searchName) p(`${where} needs the marketplace extension ID`);
    if (port.variantNames) {
      for (const slug of Object.keys(port.variantNames)) {
        if (!f.variants.some((v) => v.slug === slug)) p(`${where}: variantNames mentions unknown variant "${slug}"`);
      }
    }
  }
}

const SLUG_PART = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const terminalHome = URL.parse(TERMINAL_THEMES_URL);
if (!terminalHome || terminalHome.protocol !== "https:" || terminalHome.hostname !== "terminalthemes.com" || terminalHome.pathname !== "/") {
  problems.push(`terminal-themes: home URL should be https://terminalthemes.com`);
}
for (const [key, url] of Object.entries(terminalThemes)) {
  const [familySlug, variantSlug, extra] = key.split("/");
  if (!familySlug || !variantSlug || extra !== undefined || !SLUG_PART.test(familySlug) || !SLUG_PART.test(variantSlug)) {
    problems.push(`terminal-themes: "${key}" should be "family-slug/variant-slug"`);
    continue;
  }
  const family = curated.find((f) => f.slug === familySlug);
  if (!family) {
    problems.push(`terminal-themes: no curated theme "${familySlug}"`);
    continue;
  }
  if (!family.variants.some((v) => v.slug === variantSlug)) {
    problems.push(`terminal-themes: ${familySlug} has no variant "${variantSlug}"`);
  }
  const parsed = URL.parse(url);
  if (!parsed || parsed.protocol !== "https:" || parsed.hostname !== "terminalthemes.com" || !parsed.pathname.startsWith("/themes/")) {
    problems.push(`terminal-themes: "${key}" should be an https://terminalthemes.com/themes/... URL`);
  }
}

if (problems.length) {
  console.error(`Found ${problems.length} problem${problems.length === 1 ? "" : "s"} in theme data:\n`);
  for (const problem of problems) console.error(`  ${problem}`);
  process.exit(1);
}
const linkCount = Object.keys(terminalThemes).length;
console.log(`${curated.length} curated themes look good (${linkCount} terminal theme link${linkCount === 1 ? "" : "s"}).`);
