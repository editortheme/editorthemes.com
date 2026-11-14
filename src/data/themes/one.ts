import { defineFamily } from "../define";
import { emacs, helix, jetbrains, neovim, vim, vscode, zedBuiltin } from "../ports";

export default defineFamily({
  slug: "one",
  name: "One Dark and One Light",
  author: "Atom, binaryify",
  description: "Atom's default syntax themes, kept alive in nearly every editor after Atom itself was retired.",
  repo: "https://github.com/Binaryify/OneDark-Pro",
  license: "MIT",
  tags: ["classic", "atom"],
  popularity: 95,
  defaultVariant: "dark",
  variants: [
    {
      slug: "dark",
      name: "One Dark",
      kind: "dark",
      ui: {
        bg: "#282c34", fg: "#abb2bf", sidebar: "#21252b", panel: "#21252b", muted: "#495162", border: "#181a1f",
        selection: "#3e4451", line: "#2c313c", cursor: "#528bff", accent: "#4d78cc", red: "#e06c75", green: "#98c379",
        yellow: "#e5c07b", blue: "#61afef", magenta: "#c678dd", cyan: "#56b6c2",
      },
      syntax: {
        comment: "#7f848e", keyword: "#c678dd", string: "#98c379", number: "#d19a66", function: "#61afef", type: "#e5c07b",
        variable: "#e06c75", constant: "#d19a66", operator: "#56b6c2", tag: "#e06c75", attribute: "#d19a66", punctuation: "#abb2bf",
      },
    },
    {
      slug: "light",
      name: "One Light",
      kind: "light",
      ui: {
        bg: "#fafafa", fg: "#383a42", sidebar: "#eaeaeb", panel: "#eaeaeb", muted: "#9d9d9f", border: "#dbdbdc",
        selection: "#e5e5e6", line: "#f0f0f1", cursor: "#526fff", accent: "#4078f2", red: "#e45649", green: "#50a14f",
        yellow: "#c18401", blue: "#4078f2", magenta: "#a626a4", cyan: "#0184bc",
      },
      syntax: {
        comment: "#a0a1a7", keyword: "#a626a4", string: "#50a14f", number: "#986801", function: "#4078f2", type: "#c18401",
        variable: "#e45649", constant: "#986801", operator: "#0184bc", tag: "#e45649", attribute: "#986801", punctuation: "#383a42",
      },
    },
  ],
  ports: [
    vscode("zhuangtongfa.material-theme", { variantNames: { dark: "One Dark Pro" } }),
    vscode("akamud.vscode-theme-onelight", { variantNames: { light: "Atom One Light" } }),
    jetbrains("One Dark theme"),
    zedBuiltin({ variantNames: { dark: "One Dark", light: "One Light" } }),
    neovim("navarasu/onedark.nvim", "onedark"),
    vim("joshdick/onedark.vim", "onedark"),
    helix({ dark: "onedark", light: "onelight" }),
    emacs("doomemacs/themes", "doom-one", { dark: "doom-one", light: "doom-one-light" }),
  ],
});
