import { defineFamily } from "../define";
import { emacs, helix, jetbrains, neovim, sublime, vim, vscode, xcode, zed } from "../ports";

export default defineFamily({
  slug: "nord",
  name: "Nord",
  author: "Sven Greb",
  description: "Arctic, north-bluish palette with calm frost blues and muted aurora accents.",
  repo: "https://github.com/nordtheme/nord",
  homepage: "https://www.nordtheme.com",
  license: "MIT",
  tags: ["blue", "calm", "community"],
  popularity: 91,
  variants: [
    {
      slug: "nord",
      name: "Nord",
      kind: "dark",
      ui: {
        bg: "#2e3440", fg: "#d8dee9", sidebar: "#2b303b", panel: "#3b4252", muted: "#4c566a", border: "#3b4252",
        selection: "#434c5e", line: "#3b4252", cursor: "#d8dee9", accent: "#88c0d0", red: "#bf616a", green: "#a3be8c",
        yellow: "#ebcb8b", blue: "#81a1c1", magenta: "#b48ead", cyan: "#88c0d0",
      },
      syntax: {
        comment: "#616e88", keyword: "#81a1c1", string: "#a3be8c", number: "#b48ead", function: "#88c0d0", type: "#8fbcbb",
        variable: "#d8dee9", constant: "#81a1c1", operator: "#81a1c1", tag: "#81a1c1", attribute: "#8fbcbb", punctuation: "#eceff4",
      },
    },
  ],
  ports: [
    vscode("arcticicestudio.nord-visual-studio-code", { official: true }),
    jetbrains("Nord", { official: true }),
    zed("Nord"),
    neovim("gbprod/nord.nvim", "nord"),
    vim("nordtheme/vim", "nord", undefined, { official: true }),
    sublime("Nord", { official: true }),
    helix({ nord: "nord" }),
    emacs("nordtheme/emacs", "nord", undefined, { official: true }),
    xcode("arcticicestudio/nord-xcode", { official: true }),
  ],
});
