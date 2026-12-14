# editorthemes.com

Color themes for VS Code, JetBrains IDEs, Zed, Neovim, Vim, Sublime Text, Helix, Emacs, Xcode and Visual Studio, with a live preview of every variant in each editor.

Live at [editorthemes.com](https://editorthemes.com).

## Development

Requires Node 24 and pnpm.

```sh
pnpm install
pnpm dev      # http://localhost:4321
pnpm check    # type check
pnpm build    # static site in dist/
pnpm check-seo # verify metadata and crawl the built HTML directory (after build)
```

## Trying themes in the browser

The action on a theme page follows the selected editor and variant.

| Editor | What opens |
| --- | --- |
| VS Code | [VS Code for the Web](https://code.visualstudio.com/docs/remote/vscode-web#_themes) with the Marketplace extension and theme name. Availability depends on the extension's web support. Missing variants, paid ports and extensions without an ID are skipped. |
| Neovim | Neovim WASM with the pinned Catppuccin and Tokyo Night plugins, or a colorscheme generated from the catalog for other themes. |
| Vim | Vim 8.2 WASM with highlight groups generated from the catalog. |
| Emacs | GNU Emacs 30.2 in a browser terminal. The selected palette maps to terminal colors and font-lock faces. TypeScript uses JS mode. Rust and Go use basic highlighting. |
| Helix | The experimental WASIX port with bundled themes where available and generated TOML otherwise. The default sample is Python. TypeScript is plain text. Resizing scales the terminal grid. |

Local playgrounds label native schemes and approximations. The URL stores the editor, theme, variant and sample language. Try [Neovim with Tokyo Night Moon](http://127.0.0.1:4321/playground/neovim?theme=tokyo-night&variant=moon&lang=py) or [Helix with Catppuccin](http://127.0.0.1:4321/playground/helix?theme=catppuccin&variant=mocha). Edits in local previews live in memory until reset or exit, including files saved inside the editor.

### Development and testing

The first start or build downloads pinned runtime artifacts and checks SHA-256 hashes before use. Allow about 220 MB for downloads. The preparation script caches them under `.cache/playground`, repacks the Emacs runtime with compiled libraries, and generates self-hosted assets and notices under `public/playground/assets`. Keep those files out of Git. Only the playground for the chosen editor loads its runtime in the browser.

Use HTTPS or localhost. The WebAssembly workers require `Cross-Origin-Opener-Policy: same-origin` and `Cross-Origin-Embedder-Policy: require-corp`. Cloudflare applies these through `public/_headers`. Astro mirrors them in development and preview. Other routes keep their existing headers.

Run the following commands with the site running in another terminal.

```sh
PLAYWRIGHT_SKIP_BROWSER_GC=1 pnpm exec playwright install chromium firefox webkit
pnpm test:playground
# To test a local Wrangler server after pnpm build and npx wrangler dev --local
PLAYGROUND_URL=http://127.0.0.1:8787 pnpm test:playground
```

To add a native Neovim port, pin its repository, revision, archive hash and supported variants in `src/lib/playground.ts`. The activation commands come from the curated Neovim port's `variantNames`. Verify the plugin works without external tools, check its license and compare the rendered colors with native Neovim before enabling links. When upgrading Neovim, update the release and license checksums and recheck the worker's libuv shared-memory layout and stdin descriptor against the upstream WASM example.

The other editor downloads are pinned in `scripts/playground-sources.json`. Check the upstream licenses and corresponding source links on upgrades. The Vim adapter uses only drawing, lifecycle and input events. The Emacs worker mounts samples in memory without the upstream storage or process services. The Helix filesystem contains just its runtime, config and samples. Never load arbitrary theme code from a URL parameter.

## Adding a theme

See [CONTRIBUTING.md](CONTRIBUTING.md). In short: `pnpm new-theme "Name" theme-file.json` creates the theme from its VS Code, TextMate or JetBrains file, then you add where it can be installed and open a pull request.

## Theme data

- **Hand-curated themes** live in `src/data/themes/`, one file per theme family.
- **Everything else** is collected from the editor marketplaces by `scripts/ingest/` and written to `src/data/generated/`.

To refresh the data:

```sh
pnpm ingest
```

This downloads theme packages into `.cache/` and can take a while on the first run. The Vim and Neovim step reads colorschemes by running them in a headless Neovim. That only happens on macOS, inside a sandbox with no network access. Without Neovim it falls back to parsing the Vim script.

## Deployment

The site is static and is served by Cloudflare Workers static assets:

```sh
pnpm build && pnpm dlx wrangler deploy
```

Cloudflare Redirect Rules run before the static assets. Keep these rules enabled in this order in the zone dashboard (all use **301** and preserve query strings):

- **Remove trailing slash permanently**: match `(http.host in {"editorthemes.com" "www.editorthemes.com"} and http.request.uri.path ne "/" and ends_with(http.request.uri.path, "/"))`, target `concat("https://editorthemes.com", substring(http.request.uri.path, 0, -1))`.
- **Redirect from WWW to root**: the existing HTTPS www redirect.
- **HTTP to canonical HTTPS**: match `(http.host in {"editorthemes.com" "www.editorthemes.com"} and not ssl)`, target `concat("https://editorthemes.com", http.request.uri.path)`.

The slash rule overrides Workers static assets' automatic 307 redirects. `/themes` and `/themes/page/2` onward provide a complete HTML directory; every variant is linked without JavaScript.

Social metadata uses `public/social-preview.png` (1200 × 630), and `public/favicon.ico` complements the SVG icon. Regenerate them with Pillow and local IBM Plex font files:

```sh
python3 scripts/generate-site-images.py --sans /path/to/IBMPlexSans-Regular.ttf --mono /path/to/IBMPlexMono-Regular.ttf
```

## License

The code is released under the [MIT License](LICENSE).

## Themes

Every theme belongs to its author. Colors shown on the site are approximations of each theme's editor palette. Follow the install links to get the real thing.
