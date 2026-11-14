import { defineFamily } from "../define";
import { helix, jetbrains, neovim, sublime, vim, vscode, zedBuiltin } from "../ports";

export default defineFamily({
  slug: "ayu",
  name: "Ayu",
  author: "Ike Ku",
  description: "Simple theme with bright colors in three versions: dark, mirage and light.",
  repo: "https://github.com/ayu-theme/ayu-colors",
  license: "MIT",
  tags: ["bright", "classic"],
  popularity: 86,
  defaultVariant: "mirage",
  variants: [
    {
      slug: "dark",
      name: "Dark",
      kind: "dark",
      ui: {
        bg: "#0d1017", fg: "#bfbdb6", sidebar: "#0b0e14", panel: "#0b0e14", muted: "#6c7380", border: "#1b1f29",
        selection: "#273747", line: "#161a24", cursor: "#e6b450", accent: "#e6b450", red: "#d95757", green: "#7fd962",
        yellow: "#e6b450", blue: "#59c2ff", magenta: "#d2a6ff", cyan: "#95e6cb",
      },
      syntax: {
        comment: "#626a73", keyword: "#ff8f40", string: "#aad94c", number: "#d2a6ff", function: "#ffb454", type: "#59c2ff",
        variable: "#bfbdb6", constant: "#d2a6ff", operator: "#f29668", tag: "#39bae6", attribute: "#ffb454", punctuation: "#bfbdb6b3",
      },
    },
    {
      slug: "mirage",
      name: "Mirage",
      kind: "dark",
      ui: {
        bg: "#1f2430", fg: "#cccac2", sidebar: "#1c212b", panel: "#1c212b", muted: "#707a8c", border: "#171b24",
        selection: "#33415e", line: "#1a1f29", cursor: "#ffcc66", accent: "#ffcc66", red: "#ff6666", green: "#87d96c",
        yellow: "#ffcc66", blue: "#73d0ff", magenta: "#dfbfff", cyan: "#95e6cb",
      },
      syntax: {
        comment: "#6e7c8f", keyword: "#ffad66", string: "#d5ff80", number: "#dfbfff", function: "#ffd173", type: "#73d0ff",
        variable: "#cccac2", constant: "#dfbfff", operator: "#f29e74", tag: "#5ccfe6", attribute: "#ffd173", punctuation: "#cccac2b3",
      },
    },
    {
      slug: "light",
      name: "Light",
      kind: "light",
      ui: {
        bg: "#fcfcfc", fg: "#5c6166", sidebar: "#f8f9fa", panel: "#f8f9fa", muted: "#8a9199", border: "#e7eaed",
        selection: "#dde8f3", line: "#f0f2f5", cursor: "#ffaa33", accent: "#ffaa33", red: "#e65050", green: "#6cbf43",
        yellow: "#f2ae49", blue: "#399ee6", magenta: "#a37acc", cyan: "#4cbf99",
      },
      syntax: {
        comment: "#adaeb1", keyword: "#fa8d3e", string: "#86b300", number: "#a37acc", function: "#f2ae49", type: "#399ee6",
        variable: "#5c6166", constant: "#a37acc", operator: "#ed9366", tag: "#55b4d4", attribute: "#f2ae49", punctuation: "#5c6166b3",
      },
    },
  ],
  ports: [
    vscode("teabyii.ayu", { variantNames: { dark: "Ayu Dark", mirage: "Ayu Mirage", light: "Ayu Light" } }),
    jetbrains("Ayu Theme"),
    zedBuiltin({ variantNames: { dark: "Ayu Dark", mirage: "Ayu Mirage", light: "Ayu Light" } }),
    neovim("Shatur/neovim-ayu", "ayu", { dark: "ayu-dark", mirage: "ayu-mirage", light: "ayu-light" }),
    vim("ayu-theme/ayu-vim", "ayu", undefined, { official: true }),
    sublime("ayu", { official: true }),
    helix({ dark: "ayu_dark", mirage: "ayu_mirage", light: "ayu_light" }),
  ],
});
