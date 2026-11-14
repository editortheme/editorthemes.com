import { defineFamily } from "../define";
import { emacs, helix, neovim, vscode, zed } from "../ports";

export default defineFamily({
  slug: "kanagawa",
  name: "Kanagawa",
  author: "rebelot",
  description: "Dark theme inspired by the colors of Katsushika Hokusai's The Great Wave off Kanagawa.",
  repo: "https://github.com/rebelot/kanagawa.nvim",
  license: "MIT",
  tags: ["muted", "warm"],
  popularity: 84,
  featured: { since: "2026-11-01" },
  defaultVariant: "wave",
  variants: [
    {
      slug: "wave",
      name: "Wave",
      kind: "dark",
      ui: {
        bg: "#1f1f28", fg: "#dcd7ba", sidebar: "#16161d", panel: "#16161d", muted: "#54546d", border: "#16161d",
        selection: "#2d4f67", line: "#2a2a37", cursor: "#c8c093", accent: "#7e9cd8", red: "#e82424", green: "#98bb6c",
        yellow: "#e6c384", blue: "#7e9cd8", magenta: "#957fb8", cyan: "#7aa89f",
      },
      syntax: {
        comment: "#727169", keyword: "#957fb8", string: "#98bb6c", number: "#d27e99", function: "#7e9cd8", type: "#7aa89f",
        variable: "#dcd7ba", constant: "#ffa066", operator: "#c0a36e", tag: "#7fb4ca", attribute: "#e6c384", punctuation: "#9cabca",
      },
    },
    {
      slug: "dragon",
      name: "Dragon",
      kind: "dark",
      ui: {
        bg: "#181616", fg: "#c5c9c5", sidebar: "#0d0c0c", panel: "#0d0c0c", muted: "#625e5a", border: "#0d0c0c",
        selection: "#2d4f67", line: "#282727", cursor: "#c8c093", accent: "#8ba4b0", red: "#c4746e", green: "#87a987",
        yellow: "#c4b28a", blue: "#8ba4b0", magenta: "#a292a3", cyan: "#8ea4a2",
      },
      syntax: {
        comment: "#737c73", keyword: "#8992a7", string: "#8a9a7b", number: "#a292a3", function: "#8ba4b0", type: "#8ea4a2",
        variable: "#c5c9c5", constant: "#b6927b", operator: "#9e9b93", tag: "#c4746e", attribute: "#c4b28a", punctuation: "#9e9b93",
      },
    },
    {
      slug: "lotus",
      name: "Lotus",
      kind: "light",
      ui: {
        bg: "#f2ecbc", fg: "#545464", sidebar: "#e5ddb0", panel: "#e5ddb0", muted: "#a09cac", border: "#dcd5ac",
        selection: "#c9cbd1", line: "#e4d794", cursor: "#43436c", accent: "#4d699b", red: "#c84053", green: "#6f894e",
        yellow: "#77713f", blue: "#4d699b", magenta: "#624c83", cyan: "#597b75",
      },
      syntax: {
        comment: "#8a8980", keyword: "#624c83", string: "#6f894e", number: "#b35b79", function: "#4d699b", type: "#597b75",
        variable: "#545464", constant: "#cc6d00", operator: "#836f4a", tag: "#4e8ca2", attribute: "#77713f", punctuation: "#4e8ca2",
      },
    },
  ],
  ports: [
    vscode("qufiwefefwoyn.kanagawa"),
    zed("Kanagawa"),
    neovim("rebelot/kanagawa.nvim", "kanagawa", { wave: "kanagawa-wave", dragon: "kanagawa-dragon", lotus: "kanagawa-lotus" }, { official: true }),
    helix({ wave: "kanagawa" }),
    emacs("Fabiokleis/emacs-kanagawa-theme", "kanagawa"),
  ],
});
