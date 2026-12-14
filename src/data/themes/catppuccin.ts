import { defineFamily, type VariantInput } from "../define";
import { emacs, helix, jetbrains, neovim, sublime, vim, visualStudio, vscode, xcode, zed } from "../ports";

interface Flavor {
  rosewater: string;
  flamingo: string;
  pink: string;
  mauve: string;
  red: string;
  maroon: string;
  peach: string;
  yellow: string;
  green: string;
  teal: string;
  sky: string;
  sapphire: string;
  blue: string;
  lavender: string;
  text: string;
  subtext0: string;
  overlay2: string;
  overlay0: string;
  surface2: string;
  surface1: string;
  surface0: string;
  base: string;
  mantle: string;
  crust: string;
}

const mocha: Flavor = {
  rosewater: "#f5e0dc", flamingo: "#f2cdcd", pink: "#f5c2e7", mauve: "#cba6f7", red: "#f38ba8", maroon: "#eba0ac",
  peach: "#fab387", yellow: "#f9e2af", green: "#a6e3a1", teal: "#94e2d5", sky: "#89dceb", sapphire: "#74c7ec",
  blue: "#89b4fa", lavender: "#b4befe", text: "#cdd6f4", subtext0: "#a6adc8", overlay2: "#9399b2", overlay0: "#6c7086",
  surface2: "#585b70", surface1: "#45475a", surface0: "#313244", base: "#1e1e2e", mantle: "#181825", crust: "#11111b",
};
const macchiato: Flavor = {
  rosewater: "#f4dbd6", flamingo: "#f0c6c6", pink: "#f5bde6", mauve: "#c6a0f6", red: "#ed8796", maroon: "#ee99a0",
  peach: "#f5a97f", yellow: "#eed49f", green: "#a6da95", teal: "#8bd5ca", sky: "#91d7e3", sapphire: "#7dc4e4",
  blue: "#8aadf4", lavender: "#b7bdf8", text: "#cad3f5", subtext0: "#a5adcb", overlay2: "#939ab7", overlay0: "#6e738d",
  surface2: "#5b6078", surface1: "#494d64", surface0: "#363a4f", base: "#24273a", mantle: "#1e2030", crust: "#181926",
};
const frappe: Flavor = {
  rosewater: "#f2d5cf", flamingo: "#eebebe", pink: "#f4b8e4", mauve: "#ca9ee6", red: "#e78284", maroon: "#ea999c",
  peach: "#ef9f76", yellow: "#e5c890", green: "#a6d189", teal: "#81c8be", sky: "#99d1db", sapphire: "#85c1dc",
  blue: "#8caaee", lavender: "#babbf1", text: "#c6d0f5", subtext0: "#a5adce", overlay2: "#949cbb", overlay0: "#737994",
  surface2: "#626880", surface1: "#51576d", surface0: "#414559", base: "#303446", mantle: "#292c3c", crust: "#232634",
};
const latte: Flavor = {
  rosewater: "#dc8a78", flamingo: "#dd7878", pink: "#ea76cb", mauve: "#8839ef", red: "#d20f39", maroon: "#e64553",
  peach: "#fe640b", yellow: "#df8e1d", green: "#40a02b", teal: "#179299", sky: "#04a5e5", sapphire: "#209fb5",
  blue: "#1e66f5", lavender: "#7287fd", text: "#4c4f69", subtext0: "#6c6f85", overlay2: "#7c7f93", overlay0: "#9ca0b0",
  surface2: "#acb0be", surface1: "#bcc0cc", surface0: "#ccd0da", base: "#eff1f5", mantle: "#e6e9ef", crust: "#dce0e8",
};

function variant(slug: string, name: string, kind: "dark" | "light", p: Flavor): VariantInput {
  return {
    slug,
    name,
    kind,
    ui: {
      bg: p.base,
      fg: p.text,
      sidebar: p.mantle,
      panel: p.crust,
      muted: p.overlay0,
      border: kind === "dark" ? p.crust : p.surface0,
      selection: kind === "dark" ? p.surface1 : p.surface0,
      line: kind === "dark" ? `${p.surface0}99` : `${p.surface0}88`,
      cursor: p.rosewater,
      accent: p.mauve,
      red: p.red,
      green: p.green,
      yellow: p.yellow,
      blue: p.blue,
      magenta: p.pink,
      cyan: p.teal,
    },
    syntax: {
      comment: p.overlay2,
      keyword: p.mauve,
      string: p.green,
      number: p.peach,
      function: p.blue,
      type: p.yellow,
      variable: p.text,
      constant: p.peach,
      operator: p.sky,
      tag: p.blue,
      attribute: p.yellow,
      punctuation: p.overlay2,
    },
  };
}

export default defineFamily({
  slug: "catppuccin",
  name: "Catppuccin",
  author: "Catppuccin",
  description: "Soothing pastel theme with one light and three dark flavors, ported to almost every app there is.",
  repo: "https://github.com/catppuccin/catppuccin",
  homepage: "https://catppuccin.com",
  license: "MIT",
  tags: ["pastel", "soft", "community"],
  popularity: 98,
  featured: { since: "2026-11-01" },
  defaultVariant: "mocha",
  variants: [
    variant("mocha", "Mocha", "dark", mocha),
    variant("macchiato", "Macchiato", "dark", macchiato),
    variant("frappe", "Frappé", "dark", frappe),
    variant("latte", "Latte", "light", latte),
  ],
  ports: [
    vscode("Catppuccin.catppuccin-vsc", {
      official: true,
      variantNames: { mocha: "Catppuccin Mocha", macchiato: "Catppuccin Macchiato", frappe: "Catppuccin Frappé", latte: "Catppuccin Latte" },
    }),
    jetbrains("Catppuccin Theme", { url: "https://github.com/catppuccin/jetbrains", official: true }),
    zed("Catppuccin", { url: "https://github.com/catppuccin/zed", official: true }),
    neovim("catppuccin/nvim", "catppuccin-mocha", { mocha: "catppuccin-mocha", macchiato: "catppuccin-macchiato", frappe: "catppuccin-frappe", latte: "catppuccin-latte" }, { official: true }),
    vim("catppuccin/vim", "catppuccin_mocha", { mocha: "catppuccin_mocha", macchiato: "catppuccin_macchiato", frappe: "catppuccin_frappe", latte: "catppuccin_latte" }, { official: true }),
    sublime("Catppuccin", { url: "https://github.com/catppuccin/sublime-text", official: true }),
    helix({ mocha: "catppuccin_mocha", macchiato: "catppuccin_macchiato", frappe: "catppuccin_frappe", latte: "catppuccin_latte" }),
    emacs("catppuccin/emacs", "catppuccin", undefined, { official: true }),
    xcode("catppuccin/xcode", { official: true }),
    visualStudio("catppuccin/visual-studio", { official: true }),
  ],
});
