# Contributing

Thanks for helping. Most contributions add a theme or fix one, and neither needs much code.

## Suggest a theme without writing code

[Open an "Add a theme" issue](https://github.com/editortheme/editorthemes.com/issues/new?template=add-theme.yml) with the theme's name and a link. To report wrong colors or a broken install link, use the "Suggest a fix" link under the details on the theme's page.

Themes with enough installs on the VS Code Marketplace, the JetBrains Marketplace, Zed, Package Control, Helix or GitHub are also picked up automatically the next time the data is refreshed.

## Add a theme yourself

You need Node 24 and pnpm.

```sh
pnpm install
```

### 1. Create the theme from its files

Point `pnpm new-theme` at the theme files you have, one file per variant. Local paths and GitHub links both work:

```sh
pnpm new-theme "Night Owl" \
  https://github.com/sdras/night-owl-vscode-theme/blob/main/themes/Night%20Owl-color-theme.json \
  https://github.com/sdras/night-owl-vscode-theme/blob/main/themes/Night%20Owl-Light-color-theme.json \
  --author "Sarah Drasner" --repo https://github.com/sdras/night-owl-vscode-theme
```

It reads these formats:

| Format | Files |
| --- | --- |
| VS Code color theme | `*-color-theme.json` |
| TextMate and Sublime Text | `.tmTheme` |
| JetBrains color scheme | `.icls`, or the scheme `.xml` inside a plugin |

The command writes `src/data/themes/<slug>.ts` with every color filled in and adds it to `src/data/curated.ts`.

No file in one of those formats? Copy a similar theme in `src/data/themes/` and enter the colors by hand.

### 2. Fill in the details

Open the new file and complete:

- `description`: one plain sentence about what makes the theme different.
- `author`, `repo` and `license`.
- `ports`: one entry per editor the theme can be installed in. These drive the install instructions on the page.

| Editor | Helper | Example |
| --- | --- | --- |
| VS Code | `vscode(id)` | `vscode("sdras.night-owl")`, the ID from the marketplace URL |
| JetBrains | `jetbrains(name)` | `jetbrains("Night Owl")`, the plugin name |
| Zed | `zed(name)` | `zed("Night Owl")` |
| Neovim | `neovim(repo, colorscheme)` | `neovim("oxfist/night-owl.nvim", "night-owl")` |
| Vim | `vim(repo, colorscheme)` | `vim("haishanh/night-owl.vim", "night-owl")` |
| Sublime Text | `sublime(name)` | `sublime("Night Owl")`, the Package Control name |
| Helix | `helix(names)` | `helix({ "night-owl": "night_owl" })`, variant slug to Helix theme name |
| Emacs | `emacs(repo, theme)` | `emacs("owner/repo", "night-owl")` |
| Xcode | `xcode(repo)` | `xcode("owner/repo")` |
| Visual Studio | `visualStudio(repo)` | `visualStudio("owner/repo")` |

When a variant has a different name in an editor, pass the names per variant slug. For example, `neovim("folke/tokyonight.nvim", "tokyonight", { storm: "tokyonight-storm", day: "tokyonight-day" })`.

For a paid theme, set `pricing` on the family or on a single port. `src/data/themes/dracula-pro.ts` and `src/data/themes/monokai-pro.ts` show how.

### 3. Check the preview

```sh
pnpm dev
```

Open `http://localhost:4321/themes/<slug>` and compare the preview with the real theme. Colors read from files are usually right, but check:

- **Background and text** (`ui.bg`, `ui.fg`) and the **sidebar** (`ui.sidebar`).
- **Syntax colors**: keywords, strings, functions and comments are the ones people notice first.

Each variant has 16 interface colors and 12 syntax colors, all hex:

| Key | Used for |
| --- | --- |
| `bg`, `fg` | Editor background and text |
| `sidebar`, `panel` | File tree and bottom panel backgrounds |
| `muted` | Line numbers and secondary text |
| `border`, `selection`, `line`, `cursor` | Borders, selected text, current line, cursor |
| `accent` | Active tab, focus and buttons |
| `red` … `cyan` | Terminal and status colors |
| `comment`, `keyword`, `string`, `number`, `function`, `type` | Code |
| `variable`, `constant`, `operator`, `tag`, `attribute`, `punctuation` | Code |

### 4. Open a pull request

```sh
pnpm check-themes   # placeholders, missing install details, unreadable colors
pnpm check          # type check
```

Both also run on every pull request.

## Fixing an existing theme

- **Theme with a file in `src/data/themes/`:** edit that file.
- **Theme collected from a marketplace:** these come from `src/data/generated/`, which is rewritten on every data refresh, so don't edit it. Instead, run `pnpm new-theme` with `--slug` set to the last part of the theme's page URL (for `editorthemes.com/themes/night-owl`, that's `--slug night-owl`). The hand-made theme then replaces the collected one, and the page keeps its address.

## Code changes

For anything beyond theme data, open an issue first so we can agree on the approach.
