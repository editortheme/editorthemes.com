import { defineFamily } from "../define";
import { emacs, helix, jetbrains, neovim, vim, vscode, zed } from "../ports";

export default defineFamily({
  slug: "everforest",
  name: "Everforest",
  author: "sainnhe",
  description: "Green-based, warm and soft theme designed to be easy on the eyes during long sessions.",
  repo: "https://github.com/sainnhe/everforest",
  license: "MIT",
  tags: ["green", "soft", "warm"],
  popularity: 78,
  defaultVariant: "dark",
  variants: [
    {
      slug: "dark",
      name: "Dark",
      kind: "dark",
      ui: {
        bg: "#2d353b", fg: "#d3c6aa", sidebar: "#232a2e", panel: "#232a2e", muted: "#7a8478", border: "#232a2e",
        selection: "#475258", line: "#343f44", cursor: "#d3c6aa", accent: "#a7c080", red: "#e67e80", green: "#a7c080",
        yellow: "#dbbc7f", blue: "#7fbbb3", magenta: "#d699b6", cyan: "#83c092",
      },
      syntax: {
        comment: "#859289", keyword: "#e67e80", string: "#83c092", number: "#d699b6", function: "#a7c080", type: "#dbbc7f",
        variable: "#d3c6aa", constant: "#d699b6", operator: "#e69875", tag: "#e69875", attribute: "#dbbc7f", punctuation: "#859289",
      },
    },
    {
      slug: "light",
      name: "Light",
      kind: "light",
      ui: {
        bg: "#fdf6e3", fg: "#5c6a72", sidebar: "#efebd4", panel: "#efebd4", muted: "#a6b0a0", border: "#e6e2cc",
        selection: "#e6e2cc", line: "#f4f0d9", cursor: "#5c6a72", accent: "#8da101", red: "#f85552", green: "#8da101",
        yellow: "#dfa000", blue: "#3a94c5", magenta: "#df69ba", cyan: "#35a77c",
      },
      syntax: {
        comment: "#939f91", keyword: "#f85552", string: "#35a77c", number: "#df69ba", function: "#8da101", type: "#dfa000",
        variable: "#5c6a72", constant: "#df69ba", operator: "#f57d26", tag: "#f57d26", attribute: "#dfa000", punctuation: "#939f91",
      },
    },
  ],
  ports: [
    vscode("sainnhe.everforest", { official: true }),
    jetbrains("Everforest Theme"),
    zed("Everforest"),
    neovim("neanias/everforest-nvim", "everforest"),
    vim("sainnhe/everforest", "everforest", undefined, { official: true }),
    helix({ dark: "everforest_dark", light: "everforest_light" }),
    emacs("Theory-of-Everything/everforest-emacs", "everforest-hard-dark"),
  ],
});
