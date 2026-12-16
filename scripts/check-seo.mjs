import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { terminalThemes, TERMINAL_THEMES_URL } from "../src/data/terminal-themes.ts";

const origin = "https://editorthemes.com";
const read = (path) => readFile(new URL(`../dist${path === "/" ? "/index.html" : `${path}/index.html`}`, import.meta.url), "utf8");
const links = (html) => [...html.matchAll(/<a\b[^>]*\bhref="([^"]+)"/g)].map((m) => m[1]);
const directoryPath = (path) => /^\/themes(?:\/page\/\d+)?$/.test(path);
const sitemap = await readFile(new URL("../dist/sitemap.xml", import.meta.url), "utf8");
const paths = [...sitemap.matchAll(/<loc>https:\/\/editorthemes\.com([^<]*)<\/loc>/g)].map((m) => m[1]);
assert(paths.includes("/themes"), "The directory must be in the sitemap");

// Follow only real HTML anchors, as a visitor with JavaScript disabled would.
const queue = ["/themes"];
const seen = new Set();
const themeLinks = new Set();
while (queue.length) {
  const path = queue.shift();
  if (seen.has(path)) continue;
  seen.add(path);
  const html = await read(path);
  for (const href of links(html)) {
    if (directoryPath(href) && !seen.has(href)) queue.push(href);
    else if (href.startsWith("/themes/")) themeLinks.add(href);
  }
  assert.match(html, new RegExp(`href="${origin}${path}"`), `Self canonical missing: ${path}`);
  assert.match(html, /aria-current="page"/, `Pagination has no current page: ${path}`);
}
const themePaths = paths.filter((p) => p.startsWith("/themes/") && !directoryPath(p));
// Default variants use the family URL. Check the same reciprocal link on
// the canonical theme page and every editor-specific copy of that variant.
const { families, editors } = JSON.parse(await readFile(new URL("../dist/data/themes.json", import.meta.url), "utf8"));
const terminalPrefix = `${TERMINAL_THEMES_URL}/themes/`;
const terminalLinks = new Map();
for (const [key, url] of Object.entries(terminalThemes)) {
  const [slug, variant] = key.split("/");
  const family = families.find((f) => f.s === slug);
  assert(family?.v.some(([id]) => id === variant), `Unknown TerminalThemes match: ${key}`);
  const suffix = family.v[family.d][0] === variant ? slug : key;
  terminalLinks.set(`/themes/${suffix}`, url);
  for (const index of family.e) terminalLinks.set(`/editors/${editors[index].id}/${suffix}`, url);
}
for (const path of themePaths) assert(themeLinks.has(path), `Unreachable theme: ${path}`);
for (const path of paths.filter(directoryPath)) assert(seen.has(path), `Unreachable directory page: ${path}`);
for (const path of ["/", "/editors/vscode"]) assert(links(await read(path)).includes("/themes"), `${path} must link to the directory`);

for (const path of paths) {
  const html = await read(path || "/");
  const expected = terminalLinks.get(path);
  if (expected) {
    const callout = html.match(/<p class="d-terminal"[^>]*>([\s\S]*?)<\/p>/)?.[1] ?? "";
    assert.deepEqual(links(callout), [expected], `Missing or incorrect TerminalThemes callout: ${path}`);
    terminalLinks.delete(path);
  }
  if (html.includes(terminalPrefix)) {
    const targets = links(html).filter((href) => href.startsWith(terminalPrefix));
    assert.deepEqual([...new Set(targets)], expected ? [expected] : [], `Wrong terminal theme link: ${path}`);
  }
  const head = html.slice(0, html.indexOf("</head>"));
  assert(head.includes(`rel="canonical" href="${origin}${path || "/"}"`), `Wrong canonical: ${path}`);
  assert.match(head, /property="og:image" content="https:\/\/editorthemes.com\/social-preview.png"/, `Missing social image: ${path}`);
  assert.match(head, /name="twitter:card" content="summary_large_image"/, `Missing X card: ${path}`);
  const json = head.match(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/)?.[1];
  assert(json, `Missing JSON-LD: ${path}`);
  assert.equal(JSON.parse(json)["@context"], "https://schema.org");
  assert(!head.includes('name="robots" content="noindex'), `Indexed page is noindex: ${path}`);
}
assert.deepEqual([...terminalLinks.keys()], [], "Missing pages for TerminalThemes links");

for (const [path, name] of [["/themes/monokai-pro", "Monokai Pro"], ["/themes/tokyo-night", "Tokyo Night"], ["/themes/catppuccin/macchiato", "Catppuccin Macchiato"]]) {
  const html = await read(path);
  assert(html.includes(`<title>${name} theme · editorthemes</title>`), `Wrong title: ${path}`);
  const h1 = html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)?.[1].replace(/<[^>]+>/g, "").trim();
  assert.equal(h1, name);
  assert.match(html, /Similar themes for <span data-editor-name>/);
}

const tuned = [
  ["/themes/dracula", "Dracula Theme for VS Code, JetBrains, Neovim & more", "Dracula by Zeno Rocha: 2 variants, dark and light (Alucard), for 10 editors including VS Code, JetBrains and Neovim. Preview the palette and install.", "What is the Dracula theme?"],
  ["/themes/atom-one", "One Dark Theme (Atom One) for VS Code & JetBrains", "One Dark, also called Atom One, by Mahmoud Ali: 2 variants (dark and light) for 2 editors, VS Code and JetBrains. Preview and install.", "What is the One Dark theme?"],
  ["/themes/darcula", "Darcula Theme for VS Code, JetBrains & Helix", "Darcula, the classic JetBrains dark IDE theme: 2 variants for 3 editors, VS Code, JetBrains and Helix. Preview the palette and install.", "What is the Darcula theme?"],
  ["/themes/monokai", "Monokai Theme for VS Code, JetBrains, Neovim & more", "Monokai, the classic dark syntax theme: 2 variants for 4 editors, including VS Code, JetBrains, Neovim and Helix. Preview and install.", "What is the Monokai theme?"],
];
const visibleText = (html) => html.slice(html.indexOf("<body")).replace(/<[^>]+>/g, "");
for (const [path, title, description, question] of tuned) {
  const html = await read(path);
  const head = html.slice(0, html.indexOf("</head>"));
  assert(head.includes(`<title>${title.replaceAll("&", "&amp;")} · editorthemes</title>`), `Tuned title missing: ${path}`);
  assert(head.includes(`<meta name="description" content="${description}">`), `Tuned description missing: ${path}`);
  assert(head.includes('"@type":"FAQPage"'), `FAQ structured data missing: ${path}`);
  const text = visibleText(html);
  assert(text.includes(question), `FAQ question not visible: ${path}`);
  const faq = JSON.parse(head.match(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/)[1])["@graph"].find((node) => node["@type"] === "FAQPage");
  for (const entity of faq.mainEntity) {
    assert(text.includes(entity.name), `FAQ question missing on ${path}: ${entity.name}`);
    assert(text.includes(entity.acceptedAnswer.text), `FAQ answer missing on ${path}: ${entity.acceptedAnswer.text.slice(0, 48)}`);
  }
}
const plain = await read("/themes/tokyo-night");
assert(!plain.includes("FAQPage"), "Generic theme pages must not emit FAQ structured data");
const variantPage = await read("/themes/dracula/alucard");
assert(variantPage.includes("<title>Dracula Alucard theme · editorthemes</title>"), "Variant pages keep the generic title");
assert(!variantPage.includes("FAQPage"), "Variant pages must not emit FAQ structured data");
const editorPage = await read("/editors/vscode/dracula");
assert(!editorPage.includes("FAQPage"), "Editor theme pages must not emit FAQ structured data");
assert(visibleText(editorPage).includes("Dracula theme for VS Code, JetBrains, Zed, Neovim, Vim, Sublime, Helix, Emacs, Xcode and Visual Studio"), "Editor page should link back to the family with a descriptive anchor");
assert(links(editorPage).includes("/themes/dracula"), "Editor page should link to the family URL");
const home = await read("/");
for (const path of ["/themes/dracula", "/themes/atom-one", "/themes/darcula", "/themes/monokai", "/themes/dark-rock"]) {
  assert(links(home).includes(path), `Homepage should link to ${path}`);
}
const rock = await read("/themes/dark-rock");
assert(!rock.includes("FAQPage"), "Dark Rock keeps the generic template");
for (const path of ["/themes/dracula", "/themes/atom-one", "/themes/darcula", "/themes/monokai", "/themes/one"]) {
  assert(links(rock).includes(path), `Dark Rock should link to ${path}`);
}
assert(links(await read("/themes/atom-one")).includes("/themes/one"), "Atom One should link to One Dark and One Light");
const notFound = await readFile(new URL("../dist/404.html", import.meta.url), "utf8");
assert.match(notFound, /name="robots" content="noindex, follow"/);
assert(!notFound.includes('rel="canonical"'), "404 must not declare a canonical URL");
const png = await readFile(new URL("../dist/social-preview.png", import.meta.url));
assert.equal(png.readUInt32BE(16), 1200);
assert.equal(png.readUInt32BE(20), 630);
const ico = await readFile(new URL("../dist/favicon.ico", import.meta.url));
assert.equal(ico.readUInt16LE(2), 1);
assert.equal(ico.readUInt16LE(4), 3);
console.log(`SEO checks passed: ${paths.length} indexable pages, ${seen.size} directory pages, ${themePaths.length} theme/variant URLs reachable without JavaScript.`);
