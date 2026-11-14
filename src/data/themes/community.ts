import { defineFamily, type VariantInput } from "../define";
import {
  emacs,
  emacsBuiltin,
  helix,
  jetbrains,
  neovim,
  sublime,
  vim,
  vscode,
  vscodeSearch,
  zed,
} from "../ports";

export const synthwave = defineFamily({
  slug: "synthwave-84",
  name: "SynthWave '84",
  author: "Robb Owen",
  description: "Synthwave-inspired theme with hot pinks, cyan and yellow on a deep purple background.",
  repo: "https://github.com/robb0wen/synthwave-vscode",
  license: "MIT",
  tags: ["retro", "vibrant", "purple"],
  popularity: 80,
  variants: [
    {
      slug: "synthwave-84",
      name: "SynthWave '84",
      kind: "dark",
      ui: {
        bg: "#262335", fg: "#ffffffee", sidebar: "#241b2f", panel: "#171520", muted: "#ffffff73", border: "#1e1a2b",
        selection: "#ffffff20", line: "#34294f66", cursor: "#f97e72", accent: "#ff7edb", red: "#fe4450", green: "#72f1b8",
        yellow: "#fede5d", blue: "#03edf9", magenta: "#ff7edb", cyan: "#36f9f6",
      },
      syntax: {
        comment: "#848bbd", keyword: "#fede5d", string: "#ff8b39", number: "#f97e72", function: "#36f9f6", type: "#fe4450",
        variable: "#ff7edb", constant: "#f97e72", operator: "#fede5d", tag: "#72f1b8", attribute: "#fede5d", punctuation: "#b6b1b1",
      },
    },
  ],
  ports: [vscode("RobbOwen.synthwave-vscode", { official: true }), jetbrains("SynthWave '84"), zed("SynthWave 84"), neovim("lunarvim/synthwave84.nvim", "synthwave84")],
});

export const shadesOfPurple = defineFamily({
  slug: "shades-of-purple",
  name: "Shades of Purple",
  author: "Ahmad Awais",
  description: "Bold purple theme with bright yellow and orange highlights.",
  repo: "https://github.com/ahmadawais/shades-of-purple-vscode",
  license: "MIT",
  tags: ["purple", "vibrant"],
  popularity: 76,
  variants: [
    {
      slug: "shades-of-purple",
      name: "Shades of Purple",
      kind: "dark",
      ui: {
        bg: "#2d2b55", fg: "#ffffff", sidebar: "#222244", panel: "#1e1e3f", muted: "#a599e9", border: "#1e1e3f",
        selection: "#b362ff88", line: "#1f1f41", cursor: "#fad000", accent: "#fad000", red: "#ec3a37", green: "#3ad900",
        yellow: "#fad000", blue: "#6943ff", magenta: "#ff2c70", cyan: "#80fcff",
      },
      syntax: {
        comment: "#b362ff", keyword: "#ff9d00", string: "#a5ff90", number: "#ff628c", function: "#fad000", type: "#9effff",
        variable: "#e1efff", constant: "#ff628c", operator: "#ff9d00", tag: "#9effff", attribute: "#fad000", punctuation: "#e1efff",
      },
    },
  ],
  ports: [vscode("ahmadawais.shades-of-purple", { official: true }), jetbrains("Shades of Purple"), vim("Rigellute/shades-of-purple.vim", "shades_of_purple")],
});

export const cobalt2 = defineFamily({
  slug: "cobalt2",
  name: "Cobalt2",
  author: "Wes Bos",
  description: "High contrast blue theme with yellow and orange accents, refined over years of screencasts.",
  repo: "https://github.com/wesbos/cobalt2-vscode",
  license: "MIT",
  tags: ["blue", "high contrast"],
  popularity: 74,
  variants: [
    {
      slug: "cobalt2",
      name: "Cobalt2",
      kind: "dark",
      ui: {
        bg: "#193549", fg: "#ffffff", sidebar: "#15232d", panel: "#15232d", muted: "#aaaaaa", border: "#0d3a58",
        selection: "#0050a4", line: "#1f4662", cursor: "#ffc600", accent: "#ffc600", red: "#ff0000", green: "#3ad900",
        yellow: "#ffc600", blue: "#0088ff", magenta: "#ff2c70", cyan: "#80fcff",
      },
      syntax: {
        comment: "#0088ff", keyword: "#ff9d00", string: "#a5ff90", number: "#ff628c", function: "#ffc600", type: "#80ffbb",
        variable: "#e1efff", constant: "#ff628c", operator: "#ff9d00", tag: "#9effff", attribute: "#ffc600", punctuation: "#e1efff",
      },
    },
  ],
  ports: [vscode("wesbos.theme-cobalt2", { official: true }), jetbrains("Cobalt2"), zed("Cobalt2")],
});

export const oxocarbon = defineFamily({
  slug: "oxocarbon",
  name: "Oxocarbon",
  author: "Nyoom Engineering",
  description: "Dark theme based on IBM Carbon's colors, with pink functions and purple strings on near-black.",
  repo: "https://github.com/nyoom-engineering/oxocarbon.nvim",
  license: "MIT",
  tags: ["neutral", "neovim"],
  popularity: 60,
  variants: [
    {
      slug: "oxocarbon",
      name: "Oxocarbon",
      kind: "dark",
      ui: {
        bg: "#161616", fg: "#f2f4f8", sidebar: "#131313", panel: "#131313", muted: "#525252", border: "#262626",
        selection: "#393939", line: "#262626", cursor: "#f2f4f8", accent: "#78a9ff", red: "#ee5396", green: "#42be65",
        yellow: "#ffe97b", blue: "#33b1ff", magenta: "#ff7eb6", cyan: "#3ddbd9",
      },
      syntax: {
        comment: "#6f6f6f", keyword: "#78a9ff", string: "#be95ff", number: "#82cfff", function: "#ff7eb6", type: "#08bdba",
        variable: "#f2f4f8", constant: "#3ddbd9", operator: "#78a9ff", tag: "#78a9ff", attribute: "#be95ff", punctuation: "#a8a8a8",
      },
    },
  ],
  ports: [neovim("nyoom-engineering/oxocarbon.nvim", "oxocarbon", undefined, { official: true }), helix({ oxocarbon: "oxocarbon" }), vscodeSearch("Oxocarbon")],
});

export const poimandres = defineFamily({
  slug: "poimandres",
  name: "Poimandres",
  author: "pmndrs",
  description: "Minimal, frameless dark theme with mint and soft blue accents, from the pmndrs open source collective.",
  repo: "https://github.com/drcmda/poimandres-theme",
  license: "MIT",
  tags: ["minimal", "blue"],
  popularity: 68,
  variants: [
    {
      slug: "poimandres",
      name: "Poimandres",
      kind: "dark",
      ui: {
        bg: "#1b1e28", fg: "#a6accd", sidebar: "#1b1e28", panel: "#171922", muted: "#506477", border: "#00000030",
        selection: "#717cb425", line: "#303340", cursor: "#a6accd", accent: "#5de4c7", red: "#d0679d", green: "#5de4c7",
        yellow: "#fffac2", blue: "#89ddff", magenta: "#fcc5e9", cyan: "#add7ff",
      },
      syntax: {
        comment: "#767c9d", keyword: "#91b4d5", string: "#5de4c7", number: "#5de4c7", function: "#add7ff", type: "#a6accd",
        variable: "#e4f0fb", constant: "#d0679d", operator: "#91b4d5", tag: "#5de4c7", attribute: "#91b4d5", punctuation: "#a6accd",
      },
    },
    {
      slug: "storm",
      name: "Storm",
      kind: "dark",
      ui: {
        bg: "#252b37", fg: "#a6accd", sidebar: "#252b37", panel: "#1f242e", muted: "#506477", border: "#00000030",
        selection: "#717cb425", line: "#303340", cursor: "#a6accd", accent: "#5de4c7", red: "#d0679d", green: "#5de4c7",
        yellow: "#fffac2", blue: "#89ddff", magenta: "#fcc5e9", cyan: "#add7ff",
      },
      syntax: {
        comment: "#767c9d", keyword: "#91b4d5", string: "#5de4c7", number: "#5de4c7", function: "#add7ff", type: "#a6accd",
        variable: "#e4f0fb", constant: "#d0679d", operator: "#91b4d5", tag: "#5de4c7", attribute: "#91b4d5", punctuation: "#a6accd",
      },
    },
  ],
  ports: [vscode("pmndrs.pmndrs", { official: true }), zed("Poimandres"), neovim("olivercederborg/poimandres.nvim", "poimandres"), helix({ poimandres: "poimandres", storm: "poimandres_storm" })],
});

export const vesper = defineFamily({
  slug: "vesper",
  name: "Vesper",
  author: "Rauno Freiberg",
  description: "Near-monochrome dark theme with peppermint and orange as the only accents.",
  repo: "https://github.com/raunofreiberg/vesper",
  license: "MIT",
  tags: ["minimal", "monochrome"],
  popularity: 73,
  variants: [
    {
      slug: "vesper",
      name: "Vesper",
      kind: "dark",
      ui: {
        bg: "#101010", fg: "#ffffff", sidebar: "#101010", panel: "#101010", muted: "#505050", border: "#282828",
        selection: "#ffffff25", line: "#161616", cursor: "#ffffff", accent: "#ffc799", red: "#ff8080", green: "#99ffe4",
        yellow: "#ffc799", blue: "#a0a0a0", magenta: "#ffc799", cyan: "#99ffe4",
      },
      syntax: {
        comment: "#8b8b8b", keyword: "#a0a0a0", string: "#99ffe4", number: "#ffc799", function: "#ffc799", type: "#ffc799",
        variable: "#ffffff", constant: "#ffc799", operator: "#a0a0a0", tag: "#ffc799", attribute: "#a0a0a0", punctuation: "#a0a0a0",
      },
    },
  ],
  ports: [vscode("raunofreiberg.vesper", { official: true }), zed("Vesper"), neovim("datsfilipe/vesper.nvim", "vesper"), jetbrains("Vesper")],
});

export const horizon = defineFamily({
  slug: "horizon",
  name: "Horizon",
  author: "Jonathan Olaleye",
  description: "Warm dark theme with pink, orange and teal, inspired by sunsets.",
  repo: "https://github.com/jolaleye/horizon-theme-vscode",
  license: "MIT",
  tags: ["warm", "vibrant"],
  popularity: 62,
  variants: [
    {
      slug: "horizon",
      name: "Horizon",
      kind: "dark",
      ui: {
        bg: "#1c1e26", fg: "#d5d8da", sidebar: "#1c1e26", panel: "#16161c", muted: "#4b4c53", border: "#16161c",
        selection: "#2e303e", line: "#2e303e80", cursor: "#e95378", accent: "#e95378", red: "#e95678", green: "#29d398",
        yellow: "#fab795", blue: "#26bbd9", magenta: "#ee64ac", cyan: "#59e1e3",
      },
      syntax: {
        comment: "#6c6f93", keyword: "#b877db", string: "#fab795", number: "#f09483", function: "#25b0bc", type: "#fac29a",
        variable: "#e95678", constant: "#f09483", operator: "#bbbbbb", tag: "#e95678", attribute: "#f09483", punctuation: "#bbbbbb",
      },
    },
  ],
  ports: [vscode("jolaleye.horizon-theme-vscode", { official: true }), neovim("lunarvim/horizon.nvim", "horizon"), helix({ horizon: "horizon-dark" })],
});

export const zenburn = defineFamily({
  slug: "zenburn",
  name: "Zenburn",
  author: "Jani Nurminen",
  description: "Low-contrast theme from 2002, made for long sessions in dim rooms. Still the default for many Emacs users.",
  repo: "https://github.com/jnurmine/Zenburn",
  license: "GPL-3.0",
  tags: ["classic", "low contrast", "warm"],
  popularity: 58,
  variants: [
    {
      slug: "zenburn",
      name: "Zenburn",
      kind: "dark",
      ui: {
        bg: "#3f3f3f", fg: "#dcdccc", sidebar: "#383838", panel: "#2b2b2b", muted: "#7f9f7f", border: "#2b2b2b",
        selection: "#5f5f5f", line: "#4f4f4f", cursor: "#dcdccc", accent: "#f0dfaf", red: "#cc9393", green: "#7f9f7f",
        yellow: "#f0dfaf", blue: "#8cd0d3", magenta: "#dc8cc3", cyan: "#93e0e3",
      },
      syntax: {
        comment: "#7f9f7f", keyword: "#f0dfaf", string: "#cc9393", number: "#8cd0d3", function: "#93e0e3", type: "#7cb8bb",
        variable: "#dfaf8f", constant: "#bfebbf", operator: "#f0efd0", tag: "#f0dfaf", attribute: "#dfaf8f", punctuation: "#f0efd0",
      },
    },
  ],
  ports: [
    vim("jnurmine/Zenburn", "zenburn", undefined, { official: true }),
    neovim("phha/zenburn.nvim", "zenburn"),
    emacs("bbatsov/zenburn-emacs", "zenburn"),
    vscode("ryanolsonx.zenburn"),
    helix({ zenburn: "zenburn" }),
  ],
});

interface TomorrowP {
  bg: string;
  fg: string;
  comment: string;
  selection: string;
  line: string;
  red: string;
  orange: string;
  yellow: string;
  green: string;
  aqua: string;
  blue: string;
  purple: string;
}

function tomorrowVariant(slug: string, name: string, kind: "dark" | "light", p: TomorrowP): VariantInput {
  return {
    slug,
    name,
    kind,
    ui: {
      bg: p.bg, fg: p.fg, selection: p.selection, line: p.line, muted: p.comment, accent: p.blue,
      red: p.red, green: p.green, yellow: p.yellow, blue: p.blue, magenta: p.purple, cyan: p.aqua,
    },
    syntax: {
      comment: p.comment, keyword: p.purple, string: p.green, number: p.orange, function: p.blue, type: p.yellow,
      variable: p.red, constant: p.orange, operator: p.aqua, tag: p.red, attribute: p.orange, punctuation: p.fg,
    },
  };
}

export const tomorrow = defineFamily({
  slug: "tomorrow",
  name: "Tomorrow",
  author: "Chris Kempson",
  description: "Pastel themes from 2011 that inspired a generation of editor colors, including the widely copied Tomorrow Night.",
  repo: "https://github.com/chriskempson/tomorrow-theme",
  license: "MIT",
  tags: ["classic", "pastel"],
  popularity: 67,
  defaultVariant: "night",
  variants: [
    tomorrowVariant("night", "Night", "dark", {
      bg: "#1d1f21", fg: "#c5c8c6", comment: "#969896", selection: "#373b41", line: "#282a2e", red: "#cc6666", orange: "#de935f",
      yellow: "#f0c674", green: "#b5bd68", aqua: "#8abeb7", blue: "#81a2be", purple: "#b294bb",
    }),
    tomorrowVariant("night-eighties", "Night Eighties", "dark", {
      bg: "#2d2d2d", fg: "#cccccc", comment: "#999999", selection: "#515151", line: "#393939", red: "#f2777a", orange: "#f99157",
      yellow: "#ffcc66", green: "#99cc99", aqua: "#66cccc", blue: "#6699cc", purple: "#cc99cc",
    }),
    tomorrowVariant("night-blue", "Night Blue", "dark", {
      bg: "#002451", fg: "#ffffff", comment: "#7285b7", selection: "#003f8e", line: "#00346e", red: "#ff9da4", orange: "#ffc58f",
      yellow: "#ffeead", green: "#d1f1a9", aqua: "#99ffff", blue: "#bbdaff", purple: "#ebbbff",
    }),
    tomorrowVariant("night-bright", "Night Bright", "dark", {
      bg: "#000000", fg: "#eaeaea", comment: "#969896", selection: "#424242", line: "#2a2a2a", red: "#d54e53", orange: "#e78c45",
      yellow: "#e7c547", green: "#b9ca4a", aqua: "#70c0b1", blue: "#7aa6da", purple: "#c397d8",
    }),
    tomorrowVariant("tomorrow", "Tomorrow", "light", {
      bg: "#ffffff", fg: "#4d4d4c", comment: "#8e908c", selection: "#d6d6d6", line: "#efefef", red: "#c82829", orange: "#f5871f",
      yellow: "#eab700", green: "#718c00", aqua: "#3e999f", blue: "#4271ae", purple: "#8959a8",
    }),
  ],
  ports: [
    vscode("ms-vscode.Theme-TomorrowKit"),
    vim("chriskempson/tomorrow-theme", "Tomorrow-Night", {
      night: "Tomorrow-Night", "night-eighties": "Tomorrow-Night-Eighties", "night-blue": "Tomorrow-Night-Blue", "night-bright": "Tomorrow-Night-Bright", tomorrow: "Tomorrow",
    }, { official: true }),
    sublime("Tomorrow Color Schemes"),
    emacs("purcell/color-theme-sanityinc-tomorrow", "sanityinc-tomorrow-night", {
      night: "sanityinc-tomorrow-night", "night-eighties": "sanityinc-tomorrow-eighties", "night-blue": "sanityinc-tomorrow-blue", "night-bright": "sanityinc-tomorrow-bright", tomorrow: "sanityinc-tomorrow-day",
    }),
  ],
});

interface SonokaiP {
  bg: string;
  fg: string;
  red: string;
  orange: string;
  yellow: string;
  green: string;
  blue: string;
  purple: string;
  grey: string;
}

function sonokaiVariant(slug: string, name: string, p: SonokaiP): VariantInput {
  return {
    slug,
    name,
    kind: "dark",
    ui: {
      bg: p.bg, fg: p.fg, accent: p.green, red: p.red, green: p.green, yellow: p.yellow, blue: p.blue, magenta: p.purple, cyan: p.blue,
    },
    syntax: {
      comment: p.grey, keyword: p.red, string: p.yellow, number: p.purple, function: p.green, type: p.blue, variable: p.fg,
      constant: p.orange, operator: p.red, tag: p.red, attribute: p.blue, punctuation: p.grey,
    },
  };
}

export const sonokai = defineFamily({
  slug: "sonokai",
  name: "Sonokai",
  author: "sainnhe",
  description: "High contrast theme based on Monokai Pro, in six styles from the original to Espresso.",
  repo: "https://github.com/sainnhe/sonokai",
  license: "MIT",
  tags: ["vibrant", "monokai"],
  popularity: 63,
  defaultVariant: "default",
  variants: [
    sonokaiVariant("default", "Default", { bg: "#2c2e34", fg: "#e2e2e3", red: "#fc5d7c", orange: "#f39660", yellow: "#e7c664", green: "#9ed072", blue: "#76cce0", purple: "#b39df3", grey: "#7f8490" }),
    sonokaiVariant("atlantis", "Atlantis", { bg: "#2a2f38", fg: "#e1e3e4", red: "#ff6578", orange: "#f69c5e", yellow: "#eacb64", green: "#9dd274", blue: "#72cce8", purple: "#ba9cf3", grey: "#828a9a" }),
    sonokaiVariant("andromeda", "Andromeda", { bg: "#2b2d3a", fg: "#e1e3e4", red: "#fb617e", orange: "#f89860", yellow: "#edc763", green: "#9ed06c", blue: "#6dcae8", purple: "#bb97ee", grey: "#7e8294" }),
    sonokaiVariant("shusia", "Shusia", { bg: "#2d2a2e", fg: "#e3e1e4", red: "#f85e84", orange: "#ef9062", yellow: "#e5c463", green: "#9ecd6f", blue: "#7accd7", purple: "#ab9df2", grey: "#848089" }),
    sonokaiVariant("maia", "Maia", { bg: "#273136", fg: "#e1e2e3", red: "#f76c7c", orange: "#f3a96a", yellow: "#e3d367", green: "#9cd57b", blue: "#78cee9", purple: "#baa0f8", grey: "#82878b" }),
    sonokaiVariant("espresso", "Espresso", { bg: "#312c2b", fg: "#e4e3e1", red: "#f86882", orange: "#f08d71", yellow: "#f0c66f", green: "#a6cd77", blue: "#81d0c9", purple: "#9fa0e1", grey: "#90817b" }),
  ],
  ports: [
    vim("sainnhe/sonokai", "sonokai", undefined, { official: true }),
    neovim("sainnhe/sonokai", "sonokai", undefined, { official: true }),
    vscode("sainnhe.sonokai", { official: true }),
    helix({ default: "sonokai" }),
  ],
});

export const nightfly = defineFamily({
  slug: "nightfly",
  name: "Nightfly",
  author: "Dennis B",
  description: "Dark midnight theme for Vim and Neovim with Tree-sitter, LSP and plugin support.",
  repo: "https://github.com/bluz71/vim-nightfly-colors",
  license: "MIT",
  tags: ["blue", "neovim"],
  popularity: 54,
  variants: [
    {
      slug: "nightfly",
      name: "Nightfly",
      kind: "dark",
      ui: {
        bg: "#011627", fg: "#bdc1c6", sidebar: "#081e2f", panel: "#092236", muted: "#4b6479", border: "#2c3043",
        selection: "#1d3b53", line: "#092236", cursor: "#9ca1aa", accent: "#82aaff", red: "#fc514e", green: "#a1cd5e",
        yellow: "#e3d18a", blue: "#82aaff", magenta: "#c792ea", cyan: "#7fdbca",
      },
      syntax: {
        comment: "#7c8f8f", keyword: "#c792ea", string: "#ecc48d", number: "#f78c6c", function: "#82aaff", type: "#21c7a8",
        variable: "#c3ccdc", constant: "#f78c6c", operator: "#c792ea", tag: "#82aaff", attribute: "#7fdbca", punctuation: "#a1aab8",
      },
    },
  ],
  ports: [neovim("bluz71/vim-nightfly-colors", "nightfly", undefined, { official: true }), vim("bluz71/vim-nightfly-colors", "nightfly", undefined, { official: true })],
});

export const moonfly = defineFamily({
  slug: "moonfly",
  name: "Moonfly",
  author: "Dennis B",
  description: "Charcoal dark theme for Vim and Neovim with crisp, saturated accents.",
  repo: "https://github.com/bluz71/vim-moonfly-colors",
  license: "MIT",
  tags: ["neutral", "neovim"],
  popularity: 55,
  variants: [
    {
      slug: "moonfly",
      name: "Moonfly",
      kind: "dark",
      ui: {
        bg: "#080808", fg: "#bdbdbd", sidebar: "#121212", panel: "#1c1c1c", muted: "#4e4e4e", border: "#262626",
        selection: "#2a2a2a", line: "#1c1c1c", cursor: "#9e9e9e", accent: "#80a0ff", red: "#ff5454", green: "#8cc85f",
        yellow: "#e3c78a", blue: "#80a0ff", magenta: "#cf87e8", cyan: "#79dac8",
      },
      syntax: {
        comment: "#808080", keyword: "#cf87e8", string: "#c6c684", number: "#f09479", function: "#74b2ff", type: "#36c692",
        variable: "#c6c6c6", constant: "#de935f", operator: "#e65e72", tag: "#80a0ff", attribute: "#79dac8", punctuation: "#949494",
      },
    },
  ],
  ports: [neovim("bluz71/vim-moonfly-colors", "moonfly", undefined, { official: true }), vim("bluz71/vim-moonfly-colors", "moonfly", undefined, { official: true })],
});

export const moonlight = defineFamily({
  slug: "moonlight",
  name: "Moonlight",
  author: "atomiks",
  description: "Dark blue theme based on Material Palenight, with softer contrast and more saturated colors.",
  repo: "https://github.com/atomiks/moonlight-vscode-theme",
  license: "MIT",
  tags: ["blue", "pastel"],
  popularity: 61,
  variants: [
    {
      slug: "moonlight-ii",
      name: "Moonlight II",
      kind: "dark",
      ui: {
        bg: "#222436", fg: "#c8d3f5", sidebar: "#1e2030", panel: "#1e2030", muted: "#444a73", border: "#191a2a",
        selection: "#2d3f76", line: "#2f334d", cursor: "#82aaff", accent: "#82aaff", red: "#ff757f", green: "#c3e88d",
        yellow: "#ffc777", blue: "#82aaff", magenta: "#c099ff", cyan: "#86e1fc",
      },
      syntax: {
        comment: "#7a88cf", keyword: "#c099ff", string: "#c3e88d", number: "#ff966c", function: "#82aaff", type: "#ffc777",
        variable: "#c8d3f5", constant: "#ff966c", operator: "#86e1fc", tag: "#ff757f", attribute: "#c099ff", punctuation: "#86e1fc",
      },
    },
  ],
  ports: [vscode("atomiks.moonlight", { official: true }), neovim("shaunsingh/moonlight.nvim", "moonlight")],
});

export const bluloco = defineFamily({
  slug: "bluloco",
  name: "Bluloco",
  author: "Umut Topuzoğlu",
  description: "Fancy but sophisticated theme pair with a carefully balanced, readable palette.",
  repo: "https://github.com/uloco/theme-bluloco-dark",
  license: "LGPL-3.0",
  tags: ["vibrant", "balanced"],
  popularity: 57,
  defaultVariant: "dark",
  variants: [
    {
      slug: "dark",
      name: "Dark",
      kind: "dark",
      ui: {
        bg: "#282c34", fg: "#abb2bf", sidebar: "#21242b", panel: "#21242b", muted: "#4a505d", border: "#1b1d23",
        selection: "#3d4555", line: "#2d313a", cursor: "#ffcc00", accent: "#3691ff", red: "#fc2f52", green: "#25a45c",
        yellow: "#ff936a", blue: "#3476ff", magenta: "#7a82da", cyan: "#4483aa",
      },
      syntax: {
        comment: "#636d83", keyword: "#10b1fe", string: "#f9c859", number: "#ff78f8", function: "#3fc56b", type: "#ff6480",
        variable: "#abb2bf", constant: "#ff78f8", operator: "#7a82da", tag: "#4483aa", attribute: "#ff936a", punctuation: "#abb2bf",
      },
    },
    {
      slug: "light",
      name: "Light",
      kind: "light",
      ui: {
        bg: "#f9f9f9", fg: "#383a42", sidebar: "#f1f1f1", panel: "#f1f1f1", muted: "#b0b0b0", border: "#e4e4e4",
        selection: "#d8e0f0", line: "#efefef", cursor: "#f31459", accent: "#275fe4", red: "#d52753", green: "#23974a",
        yellow: "#df631c", blue: "#275fe4", magenta: "#823ff1", cyan: "#27618d",
      },
      syntax: {
        comment: "#a0a1a7", keyword: "#0098dd", string: "#c5a332", number: "#ce33c0", function: "#23974a", type: "#d52753",
        variable: "#383a42", constant: "#ce33c0", operator: "#7a82da", tag: "#275fe4", attribute: "#df631c", punctuation: "#383a42",
      },
    },
  ],
  ports: [
    vscode("uloco.theme-bluloco-dark", { official: true, variantNames: { dark: "Bluloco Dark" } }),
    vscode("uloco.theme-bluloco-light", { official: true, variantNames: { light: "Bluloco Light" } }),
    neovim("uloco/bluloco.nvim", "bluloco", { dark: "bluloco-dark", light: "bluloco-light" }, { official: true }),
    jetbrains("Bluloco"),
  ],
});

export const panda = defineFamily({
  slug: "panda",
  name: "Panda",
  author: "Siamak Mokhtari",
  description: "Superminimal dark syntax theme with neon pink, blue and teal on charcoal.",
  repo: "https://github.com/tinkertrain/panda-syntax-vscode",
  license: "MIT",
  tags: ["neutral", "vibrant"],
  popularity: 56,
  variants: [
    {
      slug: "panda",
      name: "Panda",
      kind: "dark",
      ui: {
        bg: "#292a2b", fg: "#e6e6e6", sidebar: "#222324", panel: "#1e1f20", muted: "#757575", border: "#1c1d1e",
        selection: "#ffffff1a", line: "#31353a", cursor: "#ff2c6d", accent: "#ff75b5", red: "#ff2c6d", green: "#19f9d8",
        yellow: "#ffb86c", blue: "#45a9f9", magenta: "#ff75b5", cyan: "#6fc1ff",
      },
      syntax: {
        comment: "#676b79", keyword: "#ff75b5", string: "#19f9d8", number: "#ffb86c", function: "#6fc1ff", type: "#ffcc95",
        variable: "#e6e6e6", constant: "#ffb86c", operator: "#f3f3f3", tag: "#ff2c6d", attribute: "#ffb86c", punctuation: "#e6e6e6",
      },
    },
  ],
  ports: [vscode("tinkertrain.theme-panda", { official: true }), jetbrains("Panda Theme")],
});

export const helixDefault = defineFamily({
  slug: "helix-default",
  name: "Helix default",
  author: "Helix",
  description: "Helix's own purple default theme, sometimes called the Helix dark theme.",
  repo: "https://github.com/helix-editor/helix",
  license: "MPL-2.0",
  tags: ["default", "purple"],
  popularity: 50,
  variants: [
    {
      slug: "helix",
      name: "Default",
      kind: "dark",
      ui: {
        bg: "#3b224c", fg: "#a4a0e8", sidebar: "#281733", panel: "#281733", muted: "#5a5977", border: "#281733",
        selection: "#540099", line: "#452859", cursor: "#dbbfef", accent: "#dbbfef", red: "#f47868", green: "#9ff28f",
        yellow: "#efba5d", blue: "#6f44f0", magenta: "#dbbfef", cyan: "#9ff28f",
      },
      syntax: {
        comment: "#697c81", keyword: "#eccdba", string: "#cccccc", number: "#ffffff", function: "#ffffff", type: "#ffffff",
        variable: "#a4a0e8", constant: "#ffffff", operator: "#dbbfef", tag: "#eccdba", attribute: "#dbbfef", punctuation: "#a4a0e8",
      },
    },
  ],
  ports: [helix({ helix: "default" }, { official: true })],
});

export const modus = defineFamily({
  slug: "modus",
  name: "Modus",
  author: "Protesilaos Stavrou",
  description: "Highly accessible themes that meet WCAG AAA contrast, built into Emacs since version 28.",
  repo: "https://github.com/protesilaos/modus-themes",
  homepage: "https://protesilaos.com/emacs/modus-themes",
  license: "GPL-3.0",
  tags: ["accessible", "high contrast"],
  popularity: 59,
  defaultVariant: "vivendi",
  variants: [
    {
      slug: "vivendi",
      name: "Vivendi",
      kind: "dark",
      ui: {
        bg: "#000000", fg: "#ffffff", sidebar: "#1e1e1e", panel: "#2f2f2f", muted: "#989898", border: "#646464",
        selection: "#5a5a5a", line: "#2f3849", cursor: "#ffffff", accent: "#2fafff", red: "#ff5f59", green: "#44bc44",
        yellow: "#d0bc00", blue: "#2fafff", magenta: "#feacd0", cyan: "#00d3d0",
      },
      syntax: {
        comment: "#989898", keyword: "#b6a0ff", string: "#79a8ff", number: "#00bcff", function: "#feacd0", type: "#6ae4b9",
        variable: "#00d3d0", constant: "#00bcff", operator: "#ffffff", tag: "#b6a0ff", attribute: "#00d3d0", punctuation: "#ffffff",
      },
    },
    {
      slug: "operandi",
      name: "Operandi",
      kind: "light",
      ui: {
        bg: "#ffffff", fg: "#000000", sidebar: "#f2f2f2", panel: "#e0e0e0", muted: "#595959", border: "#9f9f9f",
        selection: "#bdbdbd", line: "#dae5ec", cursor: "#000000", accent: "#0031a9", red: "#a60000", green: "#006800",
        yellow: "#6f5500", blue: "#0031a9", magenta: "#721045", cyan: "#005e8b",
      },
      syntax: {
        comment: "#595959", keyword: "#531ab6", string: "#3548cf", number: "#0000b0", function: "#721045", type: "#005f5f",
        variable: "#005e8b", constant: "#0000b0", operator: "#000000", tag: "#531ab6", attribute: "#005e8b", punctuation: "#000000",
      },
    },
  ],
  ports: [
    emacsBuiltin("modus-vivendi", { vivendi: "modus-vivendi", operandi: "modus-operandi" }),
    neovim("miikanissi/modus-themes.nvim", "modus", { vivendi: "modus_vivendi", operandi: "modus_operandi" }),
    helix({ vivendi: "modus_vivendi", operandi: "modus_operandi" }),
    vscodeSearch("Modus Themes"),
  ],
});
