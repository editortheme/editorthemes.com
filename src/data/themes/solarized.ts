import { defineFamily } from "../define";
import { emacs, helix, jetbrains, neovim, sublimeBuiltin, vim, vscodeBuiltin, zed } from "../ports";

const accent = {
  yellow: "#b58900", orange: "#cb4b16", red: "#dc322f", magenta: "#d33682", violet: "#6c71c4", blue: "#268bd2", cyan: "#2aa198", green: "#859900",
};
const a = accent;
const syntaxColors = (comment: string, fg: string, punct: string) => ({
  comment, keyword: a.green, string: a.cyan, number: a.magenta, function: a.blue, type: a.yellow, variable: fg,
  constant: a.orange, operator: a.green, tag: a.blue, attribute: a.yellow, punctuation: punct,
});
const ansi = { red: a.red, green: a.green, yellow: a.yellow, blue: a.blue, magenta: a.magenta, cyan: a.cyan };

export default defineFamily({
  slug: "solarized",
  name: "Solarized",
  author: "Ethan Schoonover",
  description: "Precision colors designed in CIELAB with fixed lightness relationships, the same accents on a dark or light base.",
  repo: "https://github.com/altercation/solarized",
  homepage: "https://ethanschoonover.com/solarized/",
  license: "MIT",
  tags: ["classic", "low contrast"],
  popularity: 82,
  defaultVariant: "dark",
  variants: [
    {
      slug: "dark",
      name: "Dark",
      kind: "dark",
      ui: {
        bg: "#002b36", fg: "#839496", sidebar: "#00212b", panel: "#00212b", muted: "#586e75", border: "#073642",
        selection: "#274642", line: "#073642", cursor: "#d30102", accent: a.blue, ...ansi,
      },
      syntax: syntaxColors("#586e75", "#839496", "#657b83"),
    },
    {
      slug: "light",
      name: "Light",
      kind: "light",
      ui: {
        bg: "#fdf6e3", fg: "#657b83", sidebar: "#eee8d5", panel: "#eee8d5", muted: "#93a1a1", border: "#ddd6c1",
        selection: "#e6dfc8", line: "#eee8d5", cursor: "#657b83", accent: a.blue, ...ansi,
      },
      syntax: syntaxColors("#93a1a1", "#657b83", "#839496"),
    },
  ],
  ports: [
    vscodeBuiltin({ variantNames: { dark: "Solarized Dark", light: "Solarized Light" } }),
    jetbrains("Solarized Themes"),
    zed("Solarized"),
    neovim("maxmx03/solarized.nvim", "solarized"),
    vim("altercation/vim-colors-solarized", "solarized", undefined, { official: true }),
    sublimeBuiltin({ variantNames: { dark: "Solarized (dark)", light: "Solarized (light)" } }),
    helix({ dark: "solarized_dark", light: "solarized_light" }),
    emacs("bbatsov/solarized-emacs", "solarized-dark", { dark: "solarized-dark", light: "solarized-light" }),
  ],
});
