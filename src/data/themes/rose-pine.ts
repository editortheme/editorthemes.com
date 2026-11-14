import { defineFamily, type VariantInput } from "../define";
import { emacs, helix, jetbrains, neovim, sublime, vim, vscode, zed } from "../ports";

interface P {
  base: string;
  surface: string;
  overlay: string;
  muted: string;
  subtle: string;
  text: string;
  love: string;
  gold: string;
  rose: string;
  pine: string;
  foam: string;
  iris: string;
  hlLow: string;
  hlMed: string;
}

function variant(slug: string, name: string, kind: "dark" | "light", p: P): VariantInput {
  return {
    slug,
    name,
    kind,
    ui: {
      bg: p.base,
      fg: p.text,
      sidebar: p.surface,
      panel: p.surface,
      muted: p.muted,
      border: p.overlay,
      selection: p.hlMed,
      line: p.hlLow,
      cursor: p.text,
      accent: p.rose,
      red: p.love,
      green: p.pine,
      yellow: p.gold,
      blue: p.foam,
      magenta: p.iris,
      cyan: p.rose,
    },
    syntax: {
      comment: p.muted,
      keyword: p.pine,
      string: p.gold,
      number: p.gold,
      function: p.rose,
      type: p.foam,
      variable: p.text,
      constant: p.gold,
      operator: p.subtle,
      tag: p.foam,
      attribute: p.iris,
      punctuation: p.subtle,
    },
  };
}

export default defineFamily({
  slug: "rose-pine",
  name: "Rosé Pine",
  author: "Rosé Pine",
  description: "Muted, low-contrast theme with warm pinks and cool pines, in a dark, a darker moon and a light dawn variant.",
  repo: "https://github.com/rose-pine/rose-pine-theme",
  homepage: "https://rosepinetheme.com",
  license: "MIT",
  tags: ["muted", "soft", "community"],
  popularity: 90,
  featured: { since: "2026-11-01" },
  defaultVariant: "main",
  variants: [
    variant("main", "Rosé Pine", "dark", {
      base: "#191724", surface: "#1f1d2e", overlay: "#26233a", muted: "#6e6a86", subtle: "#908caa", text: "#e0def4",
      love: "#eb6f92", gold: "#f6c177", rose: "#ebbcba", pine: "#31748f", foam: "#9ccfd8", iris: "#c4a7e7", hlLow: "#21202e", hlMed: "#403d52",
    }),
    variant("moon", "Moon", "dark", {
      base: "#232136", surface: "#2a273f", overlay: "#393552", muted: "#6e6a86", subtle: "#908caa", text: "#e0def4",
      love: "#eb6f92", gold: "#f6c177", rose: "#ea9a97", pine: "#3e8fb0", foam: "#9ccfd8", iris: "#c4a7e7", hlLow: "#2a283e", hlMed: "#44415a",
    }),
    variant("dawn", "Dawn", "light", {
      base: "#faf4ed", surface: "#fffaf3", overlay: "#f2e9e1", muted: "#9893a5", subtle: "#797593", text: "#575279",
      love: "#b4637a", gold: "#ea9d34", rose: "#d7827e", pine: "#286983", foam: "#56949f", iris: "#907aa9", hlLow: "#f4ede8", hlMed: "#dfdad9",
    }),
  ],
  ports: [
    vscode("mvllow.rose-pine", { official: true }),
    jetbrains("Rose Pine", { official: true, url: "https://github.com/rose-pine/jetbrains" }),
    zed("Rosé Pine", { official: true }),
    neovim("rose-pine/neovim", "rose-pine", { main: "rose-pine-main", moon: "rose-pine-moon", dawn: "rose-pine-dawn" }, { official: true }),
    vim("rose-pine/vim", "rosepine", undefined, { official: true }),
    sublime("Rosé Pine", { url: "https://github.com/rose-pine/sublime-text", official: true }),
    helix({ main: "rose_pine", moon: "rose_pine_moon", dawn: "rose_pine_dawn" }),
    emacs("thongpv87/rose-pine-emacs", "rose-pine"),
  ],
});
