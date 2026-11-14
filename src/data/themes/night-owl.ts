import { defineFamily } from "../define";
import { helix, jetbrains, neovim, vim, vscode } from "../ports";

export default defineFamily({
  slug: "night-owl",
  name: "Night Owl",
  author: "Sarah Drasner",
  description: "Theme for night owls, tuned for color blindness and low-light conditions, with Light Owl for daytime.",
  repo: "https://github.com/sdras/night-owl-vscode-theme",
  license: "MIT",
  tags: ["blue", "accessible"],
  popularity: 85,
  defaultVariant: "night-owl",
  variants: [
    {
      slug: "night-owl",
      name: "Night Owl",
      kind: "dark",
      ui: {
        bg: "#011627", fg: "#d6deeb", sidebar: "#011627", panel: "#01111d", muted: "#4b6479", border: "#122d42",
        selection: "#1d3b53", line: "#0b2942", cursor: "#80a4c2", accent: "#7e57c2", red: "#ef5350", green: "#22da6e",
        yellow: "#addb67", blue: "#82aaff", magenta: "#c792ea", cyan: "#21c7a8",
      },
      syntax: {
        comment: "#637777", keyword: "#c792ea", string: "#ecc48d", number: "#f78c6c", function: "#82aaff", type: "#ffcb8b",
        variable: "#d6deeb", constant: "#ff5874", operator: "#c792ea", tag: "#caece6", attribute: "#addb67", punctuation: "#7fdbca",
      },
    },
    {
      slug: "light-owl",
      name: "Light Owl",
      kind: "light",
      ui: {
        bg: "#fbfbfb", fg: "#403f53", sidebar: "#f0f0f0", panel: "#f0f0f0", muted: "#90a7b2", border: "#d9d9d9",
        selection: "#e0e0e0", line: "#f0f0f0", cursor: "#90a7b2", accent: "#2aa298", red: "#de3d3b", green: "#08916a",
        yellow: "#daaa01", blue: "#288ed7", magenta: "#d6438a", cyan: "#2aa298",
      },
      syntax: {
        comment: "#989fb1", keyword: "#994cc3", string: "#c96765", number: "#aa0982", function: "#4876d6", type: "#111111",
        variable: "#403f53", constant: "#bc5454", operator: "#0c969b", tag: "#994cc3", attribute: "#4876d6", punctuation: "#0c969b",
      },
    },
  ],
  ports: [
    vscode("sdras.night-owl", { official: true }),
    jetbrains("Night Owl"),
    neovim("oxfist/night-owl.nvim", "night-owl"),
    vim("haishanh/night-owl.vim", "night-owl"),
    helix({ "night-owl": "night_owl" }),
  ],
});
