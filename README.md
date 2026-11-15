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

## License

The code is released under the [MIT License](LICENSE).

## Themes

Every theme belongs to its author. Colors shown on the site are approximations of each theme's editor palette. Follow the install links to get the real thing.
