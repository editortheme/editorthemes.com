import { defineFamily } from "../define";
import { emacs, helix, jetbrains, neovim, sublime, vim, visualStudio, vscode, xcode, zed } from "../ports";

export default defineFamily({
  slug: "dracula",
  name: "Dracula",
  author: "Zeno Rocha",
  description: "Dark theme with vivid pink, purple and green accents, with Alucard as its light counterpart.",
  repo: "https://github.com/dracula/dracula-theme",
  homepage: "https://draculatheme.com",
  license: "MIT",
  tags: ["vibrant", "classic", "community"],
  popularity: 97,
  defaultVariant: "dracula",
  variants: [
    {
      slug: "dracula",
      name: "Dracula",
      kind: "dark",
      ui: {
        bg: "#282a36", fg: "#f8f8f2", sidebar: "#21222c", panel: "#191a21", muted: "#6272a4", border: "#191a21",
        selection: "#44475a", line: "#44475a75", cursor: "#f8f8f2", accent: "#bd93f9", red: "#ff5555", green: "#50fa7b",
        yellow: "#f1fa8c", blue: "#bd93f9", magenta: "#ff79c6", cyan: "#8be9fd",
      },
      syntax: {
        comment: "#6272a4", keyword: "#ff79c6", string: "#f1fa8c", number: "#bd93f9", function: "#50fa7b", type: "#8be9fd",
        variable: "#f8f8f2", constant: "#bd93f9", operator: "#ff79c6", tag: "#ff79c6", attribute: "#50fa7b", punctuation: "#f8f8f2",
      },
    },
    {
      slug: "alucard",
      name: "Alucard",
      kind: "light",
      ui: {
        bg: "#fffbeb", fg: "#1f1f1f", sidebar: "#f5f1e1", panel: "#ece8d8", muted: "#8a8466", border: "#e4dfcb",
        selection: "#cfcfde", line: "#f1ecd6", cursor: "#1f1f1f", accent: "#644ac9", red: "#cb3a2a", green: "#14710a",
        yellow: "#846e15", blue: "#644ac9", magenta: "#a3144d", cyan: "#036a96",
      },
      syntax: {
        comment: "#6c664b", keyword: "#a3144d", string: "#846e15", number: "#644ac9", function: "#14710a", type: "#036a96",
        variable: "#1f1f1f", constant: "#644ac9", operator: "#a3144d", tag: "#a3144d", attribute: "#14710a", punctuation: "#1f1f1f",
      },
    },
  ],
  ports: [
    vscode("dracula-theme.theme-dracula", { official: true }),
    jetbrains("Dracula Theme", { official: true }),
    zed("Dracula", { official: true }),
    neovim("Mofiqul/dracula.nvim", "dracula"),
    vim("dracula/vim", "dracula", undefined, { official: true }),
    sublime("Dracula Color Scheme", { official: true }),
    helix({ dracula: "dracula" }),
    emacs("dracula/emacs", "dracula", undefined, { official: true }),
    xcode("dracula/xcode", { official: true }),
    visualStudio("dracula/visual-studio", { official: true }),
  ],
});
