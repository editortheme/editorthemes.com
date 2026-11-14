import { defineFamily, type VariantInput } from "../define";
import { emacs, helix, jetbrains, neovim, sublime, vim, vscode, zedBuiltin } from "../ports";

interface P {
  bg: string;
  bg1: string;
  bg2: string;
  sidebar: string;
  fg: string;
  fg4: string;
  gray: string;
  red: string;
  green: string;
  yellow: string;
  blue: string;
  purple: string;
  aqua: string;
  orange: string;
}

const dark = {
  bg1: "#3c3836", bg2: "#504945", fg: "#ebdbb2", fg4: "#a89984", gray: "#928374", red: "#fb4934", green: "#b8bb26",
  yellow: "#fabd2f", blue: "#83a598", purple: "#d3869b", aqua: "#8ec07c", orange: "#fe8019",
};
const light = {
  bg1: "#ebdbb2", bg2: "#d5c4a1", fg: "#3c3836", fg4: "#7c6f64", gray: "#928374", red: "#9d0006", green: "#79740e",
  yellow: "#b57614", blue: "#076678", purple: "#8f3f71", aqua: "#427b58", orange: "#af3a03",
};

function variant(slug: string, name: string, kind: "dark" | "light", p: P): VariantInput {
  return {
    slug,
    name,
    kind,
    ui: {
      bg: p.bg,
      fg: p.fg,
      sidebar: p.sidebar,
      panel: p.sidebar,
      muted: p.gray,
      border: p.bg1,
      selection: p.bg2,
      line: p.bg1,
      cursor: p.fg,
      accent: p.yellow,
      red: p.red,
      green: p.green,
      yellow: p.yellow,
      blue: p.blue,
      magenta: p.purple,
      cyan: p.aqua,
    },
    syntax: {
      comment: p.gray,
      keyword: p.red,
      string: p.green,
      number: p.purple,
      function: p.aqua,
      type: p.yellow,
      variable: p.fg,
      constant: p.purple,
      operator: p.orange,
      tag: p.blue,
      attribute: p.aqua,
      punctuation: p.fg4,
    },
  };
}

export default defineFamily({
  slug: "gruvbox",
  name: "Gruvbox",
  author: "Pavel Pertsev",
  description: "Retro groove theme with warm, earthy colors, available in dark and light with three contrast levels each.",
  repo: "https://github.com/morhetz/gruvbox",
  license: "MIT",
  tags: ["retro", "warm", "classic"],
  popularity: 92,
  defaultVariant: "dark-medium",
  variants: [
    variant("dark-hard", "Dark hard", "dark", { ...dark, bg: "#1d2021", sidebar: "#141617" }),
    variant("dark-medium", "Dark medium", "dark", { ...dark, bg: "#282828", sidebar: "#1d2021" }),
    variant("dark-soft", "Dark soft", "dark", { ...dark, bg: "#32302f", sidebar: "#282828" }),
    variant("light-hard", "Light hard", "light", { ...light, bg: "#f9f5d7", sidebar: "#f2e5bc" }),
    variant("light-medium", "Light medium", "light", { ...light, bg: "#fbf1c7", sidebar: "#f2e5bc" }),
    variant("light-soft", "Light soft", "light", { ...light, bg: "#f2e5bc", sidebar: "#ebdbb2" }),
  ],
  ports: [
    vscode("jdinhlife.gruvbox"),
    jetbrains("Gruvbox Theme"),
    zedBuiltin({ variantNames: { "dark-hard": "Gruvbox Dark Hard", "dark-medium": "Gruvbox Dark", "dark-soft": "Gruvbox Dark Soft", "light-hard": "Gruvbox Light Hard", "light-medium": "Gruvbox Light", "light-soft": "Gruvbox Light Soft" } }),
    neovim("ellisonleao/gruvbox.nvim", "gruvbox"),
    vim("morhetz/gruvbox", "gruvbox", undefined, { official: true }),
    sublime("gruvbox"),
    helix({ "dark-medium": "gruvbox", "dark-hard": "gruvbox_dark_hard", "dark-soft": "gruvbox_dark_soft", "light-medium": "gruvbox_light", "light-hard": "gruvbox_light_hard", "light-soft": "gruvbox_light_soft" }),
    emacs("greduan/emacs-theme-gruvbox", "gruvbox", { "dark-hard": "gruvbox-dark-hard", "dark-medium": "gruvbox-dark-medium", "dark-soft": "gruvbox-dark-soft", "light-hard": "gruvbox-light-hard", "light-medium": "gruvbox-light-medium", "light-soft": "gruvbox-light-soft" }),
  ],
});
