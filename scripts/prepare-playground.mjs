import { createHash } from "node:crypto";
import { gzipSync } from "node:zlib";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { unzipSync, strFromU8 } from "fflate";
import { plugins, runtimePath, pluginPath, version } from "../src/lib/playground.ts";

const cache = ".cache/playground";
const dest = "public" + runtimePath;
await mkdir(cache, { recursive: true });
await mkdir(dest, { recursive: true });

async function download(name, url, hash) {
  const file = cache + "/" + hash + "-" + name;
  let bytes;
  try {
    bytes = await readFile(file);
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
    const response = await fetch(url, { signal: AbortSignal.timeout(90000) });
    if (!response.ok) throw new Error(url + ": " + response.status);
    bytes = new Uint8Array(await response.arrayBuffer());
  }
  if (createHash("sha256").update(bytes).digest("hex") !== hash) throw new Error("Checksum mismatch for " + url);
  if (!Buffer.isBuffer(bytes)) await writeFile(file, bytes);
  return bytes;
}

const nvim = "https://github.com/neovim/neovim/releases/download/v" + version + "/nvim-wasm-emscripten.zip";
const release = unzipSync(
  await download("nvim.zip", nvim, "dfd12e267efd4b705df7e1424b6061638067bb501f733844c2d3cfbacdef2803"),
);
await writeFile(dest + "/nvim.js", release["nvim.js"]);
// A binary suffix avoids transparent server decompression. The worker inflates
// these streams explicitly, even on hosts that don't compress WASM or data.
for (const name of ["nvim.wasm", "nvim.data"]) {
  await writeFile(dest + "/" + name + ".bin", gzipSync(release[name]));
}
const license = await download(
  "neovim-license.txt",
  "https://raw.githubusercontent.com/neovim/neovim/v" + version + "/LICENSE.txt",
  "de23202ef9a51f5e654034190539739a4abece5505f2ce75e780791106707011",
);
const notices = [nvim, strFromU8(license)];
const files = {};
for (const plugin of plugins) {
  const url = "https://codeload.github.com/" + plugin.repo + "/zip/" + plugin.revision;
  const entries = unzipSync(await download(plugin.family + ".zip", url, plugin.sha256));
  const notice = Object.keys(entries).find((key) => /^[^/]+\/LICENSE(\.md)?$/.test(key));
  if (!notice) throw new Error("No license in " + plugin.repo);
  notices.push(url, strFromU8(entries[notice]));
  for (const [key, bytes] of Object.entries(entries)) {
    const path = key.slice(key.indexOf("/") + 1);
    if (/^(lua|colors)\/[\w./-]+\.(lua|vim)$/.test(path) && !path.includes("..")) {
      files["/plugins/" + plugin.family + "/" + path] = strFromU8(bytes);
    }
  }
}
await writeFile("public" + pluginPath, JSON.stringify(files));

// Browser editor distributions. Keep their code out of the JS for theme pages.
const pins = JSON.parse(await readFile(new URL("./playground-sources.json", import.meta.url)));
const artifacts = {};
async function fetchArtifact(name) {
  const { url, hash } = pins[name];
  artifacts[name] = await download(name.split("/").pop(), url, hash);
}
const names = Object.keys(pins);
for (let i = 0; i < names.length; i += 4) await Promise.all(names.slice(i, i + 4).map(fetchArtifact));

const assets = "public/playground/assets";
for (const dir of ["vim", "emacs", "emacs/licenses", "helix"]) {
  await mkdir(assets + "/" + dir, { recursive: true });
}
for (const name of ["vim.js", "vim.data", "vim.wasm"]) {
  await writeFile(assets + "/vim/" + name, await readFile("node_modules/vim-wasm/" + name));
}
notices.push(
  "Vim 8.2.0055 — https://github.com/rhysd/vim.wasm/tree/wasm-0.0.13",
  strFromU8(artifacts["vim-license.txt"]),
);

// Repack the Emscripten file index with the compiled Lisp libraries and
// character tables only. Omit sources, images, tutorials and bundled games.
const full = Buffer.concat(names.filter((n) => n.startsWith("emacs/part-")).map((n) => artifacts[n]));
const index = JSON.parse(strFromU8(artifacts["emacs/temacs.files.json"]));
if (full.length !== index.container.size) throw new Error("Incomplete Emacs runtime");
let offset = 0;
const chunks = [];
const filesIndex = [];
for (const [path, start, end] of index.files) {
  if (!/^(lisp\/subdirs\.el$|etc\/(charsets|nxml|themes)\/|lisp\/(?!games\/|gnus\/|org\/|erc\/).*\.elc$)/.test(path))
    continue;
  chunks.push(full.subarray(start, end));
  filesIndex.push({ filename: index.root + path, start: offset, end: (offset += end - start) });
}
const loader = strFromU8(artifacts["emacs/temacs.js"]);
const reduced = loader.replace(
  /loadPackage\(\{files:\[.*?\],remote_package_size:\d+\}\)/,
  () => "loadPackage(" + JSON.stringify({ files: filesIndex, remote_package_size: offset }) + ")",
);
if (loader === reduced) throw new Error("Unexpected Emacs loader");
await writeFile(assets + "/emacs/temacs.js", reduced);
await writeFile(assets + "/emacs/temacs.data.bin", gzipSync(Buffer.concat(chunks)));
for (const name of ["temacs.wasm", "bootstrap-emacs.pdmp"]) {
  await writeFile(assets + "/emacs/" + name + ".bin", gzipSync(artifacts["emacs/" + name]));
}
for (const key of names.filter((n) => n.startsWith("emacs/") && n.endsWith(".txt"))) {
  await writeFile(assets + "/emacs/licenses/" + key.slice(6), artifacts[key]);
}
notices.push(
  "GNU Emacs 30.2, GPL-3.0-or-later. See /playground/assets/emacs/licenses/NOTICE.txt and GPL-3.0-or-later.txt.",
  "Source and build instructions: https://github.com/modeverv/wasmacs/tree/814bcfdc5e762039cdbb9820a4614db9ed2fd61e",
  "Emacs source: https://github.com/emacs-mirror/emacs/tree/636f166cfc86aa90d63f592fd99f3fdd9ef95ebd",
  "Local packaging changes: /playground/assets/emacs/prepare-playground.mjs and /playground/emacs-worker.js",
);
await writeFile(assets + "/emacs/prepare-playground.mjs", await readFile(new URL(import.meta.url)));
for (const name of names.filter((n) => n.startsWith("hx/") && n !== "hx/LICENSE")) {
  await writeFile(assets + "/helix/" + name.slice(3) + ".bin", gzipSync(artifacts[name]));
}
for (const name of ["index.mjs", "worker.mjs", "wasmer_js_bg.wasm"]) {
  await writeFile(assets + "/helix/" + name, await readFile("node_modules/@joinezco/wasmersdk/dist/" + name));
}
notices.push(
  "Helix WASIX — https://github.com/ezcorg/helix-web/tree/0dea726e5e9b70e26e19a4a03b86e9f736786b98",
  strFromU8(artifacts["hx/LICENSE"]),
);
for (const pkg of ["@joinezco/wasmersdk", "@xterm/xterm", "@xterm/addon-fit"]) {
  notices.push(pkg, await readFile("node_modules/" + pkg + "/LICENSE", "utf8"));
}
await writeFile(assets + "/licenses.txt", notices.join("\n\n"));
const themes = Object.keys(JSON.parse(strFromU8(artifacts["hx/runtime-bundle.json"]))).flatMap((path) =>
  /^themes\/[\w.-]+\.toml$/.test(path) ? [path.slice(7, -5)] : [],
);
await writeFile(assets + "/helix/themes.json", JSON.stringify(themes));
