import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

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
for (const path of themePaths) assert(themeLinks.has(path), `Unreachable theme: ${path}`);
for (const path of paths.filter(directoryPath)) assert(seen.has(path), `Unreachable directory page: ${path}`);
for (const path of ["/", "/editors/vscode"]) assert(links(await read(path)).includes("/themes"), `${path} must link to the directory`);

for (const path of paths) {
  const html = await read(path || "/");
  const head = html.slice(0, html.indexOf("</head>"));
  assert(head.includes(`rel="canonical" href="${origin}${path || "/"}"`), `Wrong canonical: ${path}`);
  assert.match(head, /property="og:image" content="https:\/\/editorthemes.com\/social-preview.png"/, `Missing social image: ${path}`);
  assert.match(head, /name="twitter:card" content="summary_large_image"/, `Missing X card: ${path}`);
  const json = head.match(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/)?.[1];
  assert(json, `Missing JSON-LD: ${path}`);
  assert.equal(JSON.parse(json)["@context"], "https://schema.org");
  assert(!head.includes('name="robots" content="noindex'), `Indexed page is noindex: ${path}`);
}

for (const [path, name] of [["/themes/monokai-pro", "Monokai Pro"], ["/themes/tokyo-night", "Tokyo Night"], ["/themes/catppuccin/macchiato", "Catppuccin Macchiato"]]) {
  const html = await read(path);
  assert(html.includes(`<title>${name} theme · editorthemes</title>`), `Wrong title: ${path}`);
  const h1 = html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)?.[1].replace(/<[^>]+>/g, "").trim();
  assert.equal(h1, name);
  assert.match(html, /Similar themes for <span data-editor-name>/);
}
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
