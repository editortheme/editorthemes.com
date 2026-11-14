import { defineFamily, type VariantInput } from "../define";
import { emacs, helix, jetbrains, neovim, vim, vscode, zed } from "../ports";

interface P {
  bg: string;
  bgDark: string;
  highlight: string;
  fg: string;
  fgDark: string;
  comment: string;
  gutter: string;
  selection: string;
  blue: string;
  cyan: string;
  blue1: string;
  blue5: string;
  magenta: string;
  orange: string;
  yellow: string;
  green: string;
  green1: string;
  red: string;
  teal: string;
}

function variant(slug: string, name: string, kind: "dark" | "light", p: P): VariantInput {
  return {
    slug,
    name,
    kind,
    ui: {
      bg: p.bg,
      fg: p.fg,
      sidebar: p.bgDark,
      panel: p.bgDark,
      muted: p.gutter,
      border: kind === "dark" ? "#101014" : p.highlight,
      selection: p.selection,
      line: p.highlight,
      cursor: p.fg,
      accent: p.blue,
      red: p.red,
      green: p.green,
      yellow: p.yellow,
      blue: p.blue,
      magenta: p.magenta,
      cyan: p.cyan,
    },
    syntax: {
      comment: p.comment,
      keyword: p.magenta,
      string: p.green,
      number: p.orange,
      function: p.blue,
      type: p.blue1,
      variable: p.fg,
      constant: p.orange,
      operator: p.blue5,
      tag: p.red,
      attribute: p.magenta,
      punctuation: p.blue5,
    },
  };
}

const shared = {
  fg: "#c0caf5", fgDark: "#a9b1d6", comment: "#565f89", gutter: "#3b4261", blue: "#7aa2f7", cyan: "#7dcfff",
  blue1: "#2ac3de", blue5: "#89ddff", magenta: "#bb9af7", orange: "#ff9e64", yellow: "#e0af68", green: "#9ece6a",
  green1: "#73daca", red: "#f7768e", teal: "#1abc9c",
};

export default defineFamily({
  slug: "tokyo-night",
  name: "Tokyo Night",
  author: "enkia, folke",
  description: "Dark blue theme inspired by the lights of downtown Tokyo at night, with a matching light Day style.",
  repo: "https://github.com/folke/tokyonight.nvim",
  license: "MIT",
  tags: ["blue", "vibrant"],
  popularity: 96,
  featured: { since: "2026-11-01" },
  variants: [
    variant("night", "Night", "dark", { ...shared, bg: "#1a1b26", bgDark: "#16161e", highlight: "#292e42", selection: "#283457" }),
    variant("storm", "Storm", "dark", { ...shared, bg: "#24283b", bgDark: "#1f2335", highlight: "#292e42", selection: "#2e3c64" }),
    variant("moon", "Moon", "dark", {
      bg: "#222436", bgDark: "#1e2030", highlight: "#2f334d", fg: "#c8d3f5", fgDark: "#828bb8", comment: "#636da6",
      gutter: "#3b4261", selection: "#2d3f76", blue: "#82aaff", cyan: "#86e1fc", blue1: "#65bcff", blue5: "#89ddff",
      magenta: "#c099ff", orange: "#ff966c", yellow: "#ffc777", green: "#c3e88d", green1: "#4fd6be", red: "#ff757f", teal: "#4fd6be",
    }),
    variant("day", "Day", "light", {
      bg: "#e1e2e7", bgDark: "#d0d5e3", highlight: "#c4c8da", fg: "#3760bf", fgDark: "#6172b0", comment: "#848cb5",
      gutter: "#a8aecb", selection: "#b7c1e3", blue: "#2e7de9", cyan: "#007197", blue1: "#188092", blue5: "#006a83",
      magenta: "#9854f1", orange: "#b15c00", yellow: "#8c6c3e", green: "#587539", green1: "#387068", red: "#f52a65", teal: "#118c74",
    }),
  ],
  ports: [
    vscode("enkia.tokyo-night", { variantNames: { night: "Tokyo Night", storm: "Tokyo Night Storm", day: "Tokyo Night Light" } }),
    jetbrains("Tokyo Night"),
    zed("Tokyo Night"),
    neovim("folke/tokyonight.nvim", "tokyonight", { night: "tokyonight-night", storm: "tokyonight-storm", moon: "tokyonight-moon", day: "tokyonight-day" }),
    vim("ghifarit53/tokyonight-vim", "tokyonight"),
    helix({ night: "tokyonight", storm: "tokyonight_storm", moon: "tokyonight_moon", day: "tokyonight_day" }),
    emacs("doomemacs/themes", "doom-tokyo-night"),
  ],
});
