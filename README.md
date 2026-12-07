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
