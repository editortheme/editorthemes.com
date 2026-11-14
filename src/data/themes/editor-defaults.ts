import { defineFamily } from "../define";
import { jetbrainsBuiltin, neovim, sublimeBuiltin, vim, vscode, vscodeBuiltin, vscodeSearch, xcodeBuiltin, zed } from "../ports";

export const jetbrainsDefaults = defineFamily({
  slug: "jetbrains-defaults",
  name: "JetBrains default themes",
  author: "JetBrains",
  description: "The themes that ship with IntelliJ IDEA and the other JetBrains IDEs, including the classic Darcula.",
  homepage: "https://www.jetbrains.com",
  tags: ["default", "official"],
  popularity: 89,
  defaultVariant: "dark",
  variants: [
    {
      slug: "dark",
      name: "Dark",
      kind: "dark",
      ui: {
        bg: "#1e1f22", fg: "#bcbec4", sidebar: "#2b2d30", panel: "#2b2d30", muted: "#4b5059", border: "#1e1f22",
        selection: "#214283", line: "#26282e", cursor: "#ced0d6", accent: "#3574f0", red: "#f75464", green: "#5fb865",
        yellow: "#e0bb65", blue: "#548af7", magenta: "#c77dbb", cyan: "#2aacb8",
      },
      syntax: {
        comment: "#7a7e85", keyword: "#cf8e6d", string: "#6aab73", number: "#2aacb8", function: "#56a8f5", type: "#bcbec4",
        variable: "#bcbec4", constant: "#c77dbb", operator: "#bcbec4", tag: "#d5b778", attribute: "#bababa", punctuation: "#bcbec4",
      },
    },
    {
      slug: "darcula",
      name: "Darcula",
      kind: "dark",
      ui: {
        bg: "#2b2b2b", fg: "#a9b7c6", sidebar: "#3c3f41", panel: "#3c3f41", muted: "#606366", border: "#323232",
        selection: "#214283", line: "#323232", cursor: "#bbbbbb", accent: "#4a88c7", red: "#ff6b68", green: "#629755",
        yellow: "#bbb529", blue: "#6897bb", magenta: "#9876aa", cyan: "#299999",
      },
      syntax: {
        comment: "#808080", keyword: "#cc7832", string: "#6a8759", number: "#6897bb", function: "#ffc66d", type: "#a9b7c6",
        variable: "#a9b7c6", constant: "#9876aa", operator: "#a9b7c6", tag: "#e8bf6a", attribute: "#bababa", punctuation: "#cc7832",
      },
    },
    {
      slug: "light",
      name: "Light",
      kind: "light",
      ui: {
        bg: "#ffffff", fg: "#080808", sidebar: "#f7f8fa", panel: "#f7f8fa", muted: "#aeb3c2", border: "#ebecf0",
        selection: "#a6d2ff", line: "#f5f8fe", cursor: "#000000", accent: "#3574f0", red: "#e55230", green: "#208a3c",
        yellow: "#c7a450", blue: "#3574f0", magenta: "#871094", cyan: "#0e7c86",
      },
      syntax: {
        comment: "#8c8c8c", keyword: "#0033b3", string: "#067d17", number: "#1750eb", function: "#00627a", type: "#000000",
        variable: "#080808", constant: "#871094", operator: "#080808", tag: "#0033b3", attribute: "#174ad4", punctuation: "#080808",
      },
    },
  ],
  ports: [
    jetbrainsBuiltin({ variantNames: { dark: "Dark", darcula: "Darcula", light: "Light" } }),
    vscode("rokoroku.vscode-theme-darcula", { variantNames: { darcula: "Darcula" } }),
    neovim("xiantang/darcula-dark.nvim", "darcula-dark"),
    vim("doums/darcula", "darcula"),
    zed("JetBrains New UI"),
  ],
});

export const vscodeDefaults = defineFamily({
  slug: "vscode-defaults",
  name: "VS Code default themes",
  author: "Microsoft",
  description: "The color themes built into Visual Studio Code, from the current Modern pair to the long-standing Dark+ and Light+.",
  homepage: "https://code.visualstudio.com",
  license: "MIT",
  tags: ["default", "official"],
  popularity: 93,
  defaultVariant: "dark-modern",
  variants: [
    {
      slug: "dark-modern",
      name: "Dark Modern",
      kind: "dark",
      ui: {
        bg: "#1f1f1f", fg: "#cccccc", sidebar: "#181818", panel: "#181818", muted: "#6e7681", border: "#2b2b2b",
        selection: "#264f78", line: "#282828", cursor: "#aeafad", accent: "#0078d4", red: "#f14c4c", green: "#2ea043",
        yellow: "#cca700", blue: "#3794ff", magenta: "#bc3fbc", cyan: "#11a8cd",
      },
      syntax: {
        comment: "#6a9955", keyword: "#569cd6", string: "#ce9178", number: "#b5cea8", function: "#dcdcaa", type: "#4ec9b0",
        variable: "#9cdcfe", constant: "#4fc1ff", operator: "#d4d4d4", tag: "#569cd6", attribute: "#9cdcfe", punctuation: "#d4d4d4",
      },
    },
    {
      slug: "dark-plus",
      name: "Dark+",
      kind: "dark",
      ui: {
        bg: "#1e1e1e", fg: "#d4d4d4", sidebar: "#252526", panel: "#007acc", muted: "#858585", border: "#1e1e1e",
        selection: "#264f78", line: "#282828", cursor: "#aeafad", accent: "#007acc", red: "#f14c4c", green: "#23d18b",
        yellow: "#cca700", blue: "#3b8eea", magenta: "#bc3fbc", cyan: "#11a8cd",
      },
      syntax: {
        comment: "#6a9955", keyword: "#569cd6", string: "#ce9178", number: "#b5cea8", function: "#dcdcaa", type: "#4ec9b0",
        variable: "#9cdcfe", constant: "#4fc1ff", operator: "#d4d4d4", tag: "#569cd6", attribute: "#9cdcfe", punctuation: "#808080",
      },
    },
    {
      slug: "light-modern",
      name: "Light Modern",
      kind: "light",
      ui: {
        bg: "#ffffff", fg: "#3b3b3b", sidebar: "#f8f8f8", panel: "#f8f8f8", muted: "#6e7681", border: "#e5e5e5",
        selection: "#add6ff", line: "#f5f5f5", cursor: "#000000", accent: "#005fb8", red: "#cd3131", green: "#2ea043",
        yellow: "#bf8803", blue: "#0451a5", magenta: "#bc05bc", cyan: "#0598bc",
      },
      syntax: {
        comment: "#008000", keyword: "#0000ff", string: "#a31515", number: "#098658", function: "#795e26", type: "#267f99",
        variable: "#001080", constant: "#0070c1", operator: "#000000", tag: "#800000", attribute: "#e50000", punctuation: "#3b3b3b",
      },
    },
    {
      slug: "light-plus",
      name: "Light+",
      kind: "light",
      ui: {
        bg: "#ffffff", fg: "#000000", sidebar: "#f3f3f3", panel: "#007acc", muted: "#237893", border: "#e7e7e7",
        selection: "#add6ff", line: "#f5f5f5", cursor: "#000000", accent: "#007acc", red: "#cd3131", green: "#00bc00",
        yellow: "#949800", blue: "#0451a5", magenta: "#bc05bc", cyan: "#0598bc",
      },
      syntax: {
        comment: "#008000", keyword: "#0000ff", string: "#a31515", number: "#098658", function: "#795e26", type: "#267f99",
        variable: "#001080", constant: "#0070c1", operator: "#000000", tag: "#800000", attribute: "#e50000", punctuation: "#800000",
      },
    },
  ],
  ports: [
    vscodeBuiltin({ variantNames: { "dark-modern": "Dark Modern", "dark-plus": "Dark+", "light-modern": "Light Modern", "light-plus": "Light+" } }),
    neovim("Mofiqul/vscode.nvim", "vscode"),
    zed("VSCode Dark Modern"),
  ],
});

export const xcodeDefaults = defineFamily({
  slug: "xcode-defaults",
  name: "Xcode default themes",
  author: "Apple",
  description: "Xcode's built-in Default (Dark) and Default (Light) themes.",
  homepage: "https://developer.apple.com/xcode/",
  tags: ["default", "official", "apple"],
  popularity: 66,
  defaultVariant: "dark",
  variants: [
    {
      slug: "dark",
      name: "Default (Dark)",
      kind: "dark",
      ui: {
        bg: "#292a30", fg: "#dfdfe0", sidebar: "#212226", panel: "#1f1f24", muted: "#747478", border: "#1a1a1e",
        selection: "#515b70", line: "#2f3239", cursor: "#ffffff", accent: "#0a84ff", red: "#ff8170", green: "#78c2b3",
        yellow: "#d9c97c", blue: "#4eb0cc", magenta: "#ff7ab2", cyan: "#acf2e4",
      },
      syntax: {
        comment: "#7f8c98", keyword: "#ff7ab2", string: "#ff8170", number: "#d9c97c", function: "#78c2b3", type: "#6bdfff",
        variable: "#4eb0cc", constant: "#b281eb", operator: "#dfdfe0", tag: "#ff7ab2", attribute: "#ffa14f", punctuation: "#dfdfe0",
      },
    },
    {
      slug: "light",
      name: "Default (Light)",
      kind: "light",
      ui: {
        bg: "#ffffff", fg: "#262626", sidebar: "#f5f5f5", panel: "#ececec", muted: "#a6a6a6", border: "#e0e0e0",
        selection: "#b4d8fd", line: "#ecf5ff", cursor: "#000000", accent: "#007aff", red: "#d12f1b", green: "#3e8087",
        yellow: "#78492a", blue: "#0f68a0", magenta: "#ad3da4", cyan: "#3e8087",
      },
      syntax: {
        comment: "#707f8c", keyword: "#ad3da4", string: "#d12f1b", number: "#272ad8", function: "#3e8087", type: "#0b4f79",
        variable: "#0f68a0", constant: "#804fb8", operator: "#262626", tag: "#ad3da4", attribute: "#78492a", punctuation: "#262626",
      },
    },
  ],
  ports: [
    xcodeBuiltin(),
    vscodeSearch("Xcode Default"),
    neovim("lunacookies/vim-colors-xcode", "xcodedark", { dark: "xcodedark", light: "xcodelight" }),
    vim("lunacookies/vim-colors-xcode", "xcodedark", { dark: "xcodedark", light: "xcodelight" }),
  ],
});

export const mariana = defineFamily({
  slug: "mariana",
  name: "Mariana",
  author: "Sublime HQ",
  description: "Sublime Text's default color scheme since version 3.1, a deep blue-grey with soft pastel accents.",
  homepage: "https://www.sublimetext.com",
  tags: ["default", "official"],
  popularity: 64,
  variants: [
    {
      slug: "mariana",
      name: "Mariana",
      kind: "dark",
      ui: {
        bg: "#303841", fg: "#d8dee9", sidebar: "#262c33", panel: "#262c33", muted: "#65737e", border: "#262c33",
        selection: "#4e5a65", line: "#3a434d", cursor: "#f9ae58", accent: "#6699cc", red: "#ec5f66", green: "#99c794",
        yellow: "#fac863", blue: "#6699cc", magenta: "#c594c5", cyan: "#5fb4b4",
      },
      syntax: {
        comment: "#a6acb9", keyword: "#c594c5", string: "#99c794", number: "#f9ae58", function: "#5fb4b4", type: "#f9ae58",
        variable: "#d8dee9", constant: "#ec5f66", operator: "#f97b58", tag: "#ec5f66", attribute: "#c594c5", punctuation: "#d8dee9",
      },
    },
  ],
  ports: [sublimeBuiltin({ variantNames: { mariana: "Mariana" } }), vscodeSearch("Mariana")],
});
