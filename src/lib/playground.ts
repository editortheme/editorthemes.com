import type { EditorId, Family } from "./types";

/** Only these pinned ports and variants are installed in the Neovim playground. */
export const plugins = [
  {
    family: "catppuccin",
    repo: "catppuccin/nvim",
    revision: "edefef779ab08ce1a4a404713e3012b0d202bd35",
    sha256: "1c45a0b1627799420eb11dc92944a2c17938c5eb60be38563c3241a88e50167b",
    variants: ["mocha", "macchiato", "frappe", "latte"],
  },
  {
    family: "tokyo-night",
    repo: "folke/tokyonight.nvim",
    revision: "d22bc9dfa46761758f9e6a92cec6b490a78f49f8",
    sha256: "be5c46e3e4bb254ea14d7b344f6013f644cd5ac47970057160d630c8063c8088",
    variants: ["night", "storm", "moon", "day"],
  },
];

export const version = "0.13.0";
export const runtimePath = "/playground/assets/nvim-" + version;
export const pluginPath = "/playground/assets/plugins-" + plugins.map((p) => p.sha256.slice(0, 12)).join("-") + ".json";

export const localEditors = ["neovim", "vim", "emacs", "helix"] as const;
export type LocalEditor = (typeof localEditors)[number];

// Curated families and cross-editor matches can use different names from
// the extension's contributed themes. Only link to matching variants.
const vscodeNames: Record<string, Record<string, string>> = {
  "Equinusocio.vsc-material-theme": {
    default: "Material Theme",
    darker: "Material Theme Darker",
    ocean: "Material Theme Ocean",
    palenight: "Material Theme Palenight",
    lighter: "Material Theme Lighter",
  },
  "sdras.night-owl": { "night-owl": "Night Owl", "light-owl": "Night Owl Light" },
  "jdinhlife.gruvbox": {
    "dark-hard": "Gruvbox Dark Hard",
    "dark-medium": "Gruvbox Dark Medium",
    "dark-soft": "Gruvbox Dark Soft",
    "light-hard": "Gruvbox Light Hard",
    "light-medium": "Gruvbox Light Medium",
    "light-soft": "Gruvbox Light Soft",
  },
  "mvllow.rose-pine": { main: "Rosé Pine", moon: "Rosé Pine Moon", dawn: "Rosé Pine Dawn" },
  "arzg.xcode-theme": { light: "Xcode 11 Default Light", dark: "Xcode 11 Default Dark" },
  "ms-vscode.Theme-TomorrowKit": {
    tomorrow: "Tomorrow",
    night: "Tomorrow Night",
    "night-eighties": "Tomorrow Night Eighties",
    "night-bright": "Tomorrow Night Bright",
  },
  "sainnhe.everforest": { dark: "Everforest Dark", light: "Everforest Light" },
  "pmndrs.pmndrs": { poimandres: "poimandres", storm: "poimandres-storm" },
  "ARRRRNY.zed-one-theme": { one: "ZED One Theme Dark", light: "ZED One Theme Light" },
  "sainnhe.sonokai": {
    default: "Sonokai",
    atlantis: "Sonokai Atlantis",
    andromeda: "Sonokai Andromeda",
    shusia: "Sonokai Shusia",
    maia: "Sonokai Maia",
    espresso: "Sonokai Espresso",
  },
  "sldobri.dayle-rees-contrast": { freshcut: "Ð - Freshcut Contrast", iceberg: "Ð - Iceberg Contrast" },
};

export function playgroundUrl(editor: EditorId, family: Family, variant: string): string | undefined {
  if (!family.ports.some((p) => p.editor === editor)) return;
  if (editor === "vscode") {
    for (const port of family.ports) {
      if (
        port.editor !== editor ||
        port.kind !== "marketplace" ||
        !port.id ||
        !/^[\w-]+\.[\w-]+$/.test(port.id) ||
        (port.pricing ?? family.pricing).model === "paid"
      )
        continue;
      // A per-variant map is authoritative. Never fall back to the first
      // theme in a multi-theme extension for a missing variant.
      const names = port.variantNames ?? vscodeNames[port.id];
      const name = names ? names[variant] : port.activate;
      if (names && typeof name !== "string") continue;
      if (!names && family.defaultVariant !== variant) continue;
      const url = "https://vscode.dev/editor/theme/" + port.id;
      if (!name) return url;
      if (name !== "." && name !== "..") return url + "/" + encodeURIComponent(name);
    }
  }
  if (localEditors.some((id) => id === editor)) {
    return "/playground/" + editor + "?" + new URLSearchParams({ theme: family.slug, variant });
  }
}

export interface Scheme {
  theme: string;
  variant: string;
  name: string;
  label: string;
  command?: string;
  colors: string;
  dark: boolean;
  back: string;
}

export interface Sample {
  id: string;
  filename: string;
  code: string;
}
