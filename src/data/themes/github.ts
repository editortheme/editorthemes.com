import { defineFamily } from "../define";
import { helix, jetbrains, neovim, vscode, zed } from "../ports";

export default defineFamily({
  slug: "github",
  name: "GitHub",
  author: "GitHub",
  description: "The colors of github.com, with dark, dimmed, light and high contrast variants.",
  repo: "https://github.com/primer/github-vscode-theme",
  license: "MIT",
  tags: ["official", "clean"],
  popularity: 94,
  defaultVariant: "dark",
  variants: [
    {
      slug: "dark",
      name: "Dark",
      kind: "dark",
      ui: {
        bg: "#0d1117", fg: "#e6edf3", sidebar: "#010409", panel: "#010409", muted: "#6e7681", border: "#30363d",
        selection: "#264f78", line: "#161b22", cursor: "#2f81f7", accent: "#2f81f7", red: "#f85149", green: "#3fb950",
        yellow: "#d29922", blue: "#58a6ff", magenta: "#bc8cff", cyan: "#39c5cf",
      },
      syntax: {
        comment: "#8b949e", keyword: "#ff7b72", string: "#a5d6ff", number: "#79c0ff", function: "#d2a8ff", type: "#ffa657",
        variable: "#e6edf3", constant: "#79c0ff", operator: "#ff7b72", tag: "#7ee787", attribute: "#79c0ff", punctuation: "#e6edf3",
      },
    },
    {
      slug: "dark-dimmed",
      name: "Dark dimmed",
      kind: "dark",
      ui: {
        bg: "#22272e", fg: "#adbac7", sidebar: "#1c2128", panel: "#1c2128", muted: "#636e7b", border: "#444c56",
        selection: "#2e4a6e", line: "#2d333b", cursor: "#539bf5", accent: "#539bf5", red: "#e5534b", green: "#57ab5a",
        yellow: "#c69026", blue: "#539bf5", magenta: "#b083f0", cyan: "#39c5cf",
      },
      syntax: {
        comment: "#768390", keyword: "#f47067", string: "#96d0ff", number: "#6cb6ff", function: "#dcbdfb", type: "#f69d50",
        variable: "#adbac7", constant: "#6cb6ff", operator: "#f47067", tag: "#8ddb8c", attribute: "#6cb6ff", punctuation: "#adbac7",
      },
    },
    {
      slug: "dark-high-contrast",
      name: "Dark high contrast",
      kind: "dark",
      ui: {
        bg: "#0a0c10", fg: "#f0f3f6", sidebar: "#010409", panel: "#010409", muted: "#9ea7b3", border: "#7a828e",
        selection: "#2a4a7a", line: "#272b33", cursor: "#71b7ff", accent: "#409eff", red: "#ff6a69", green: "#26cd4d",
        yellow: "#f0b72f", blue: "#71b7ff", magenta: "#cb9eff", cyan: "#39c5cf",
      },
      syntax: {
        comment: "#bdc4cc", keyword: "#ff9492", string: "#addcff", number: "#91cbff", function: "#dbb7ff", type: "#ffb757",
        variable: "#f0f3f6", constant: "#91cbff", operator: "#ff9492", tag: "#72f088", attribute: "#91cbff", punctuation: "#f0f3f6",
      },
    },
    {
      slug: "light",
      name: "Light",
      kind: "light",
      ui: {
        bg: "#ffffff", fg: "#1f2328", sidebar: "#f6f8fa", panel: "#f6f8fa", muted: "#8c959f", border: "#d0d7de",
        selection: "#cde4fb", line: "#eaeef280", cursor: "#0969da", accent: "#0969da", red: "#cf222e", green: "#1a7f37",
        yellow: "#9a6700", blue: "#0969da", magenta: "#8250df", cyan: "#1b7c83",
      },
      syntax: {
        comment: "#6e7781", keyword: "#cf222e", string: "#0a3069", number: "#0550ae", function: "#8250df", type: "#953800",
        variable: "#1f2328", constant: "#0550ae", operator: "#cf222e", tag: "#116329", attribute: "#0550ae", punctuation: "#1f2328",
      },
    },
  ],
  ports: [
    vscode("GitHub.github-vscode-theme", {
      official: true,
      variantNames: { dark: "GitHub Dark Default", "dark-dimmed": "GitHub Dark Dimmed", "dark-high-contrast": "GitHub Dark High Contrast", light: "GitHub Light Default" },
    }),
    jetbrains("GitHub Theme"),
    zed("GitHub Theme"),
    neovim("projekt0n/github-nvim-theme", "github_dark", {
      dark: "github_dark_default", "dark-dimmed": "github_dark_dimmed", "dark-high-contrast": "github_dark_high_contrast", light: "github_light_default",
    }),
    helix({ dark: "github_dark", "dark-dimmed": "github_dark_dimmed", "dark-high-contrast": "github_dark_high_contrast", light: "github_light" }),
  ],
});
