import type { Editor, EditorId } from "../lib/types";

export const editors: Editor[] = [
  {
    id: "vscode",
    name: "Visual Studio Code",
    shortName: "VS Code",
    chrome: "vscode",
    howTo: "Install from the Extensions view, then pick the theme with Preferences: Color Theme. Also works in Cursor, Windsurf and VSCodium.",
  },
  {
    id: "jetbrains",
    name: "JetBrains IDEs",
    shortName: "JetBrains",
    chrome: "jetbrains",
    howTo: "Install from Settings → Plugins → Marketplace, then choose it under Appearance & Behavior → Appearance. Works in IntelliJ IDEA, WebStorm, PyCharm, GoLand, RustRover and the rest.",
  },
  {
    id: "zed",
    name: "Zed",
    shortName: "Zed",
    chrome: "zed",
    howTo: "Open the extensions page with zed: extensions, install the theme, then switch with theme selector: toggle.",
  },
  {
    id: "neovim",
    name: "Neovim",
    shortName: "Neovim",
    chrome: "terminal",
    howTo: "Add the plugin with your plugin manager and set it with :colorscheme.",
  },
  {
    id: "vim",
    name: "Vim",
    shortName: "Vim",
    chrome: "terminal",
    howTo: "Add the plugin with your plugin manager, enable termguicolors and set it with :colorscheme.",
  },
  {
    id: "sublime",
    name: "Sublime Text",
    shortName: "Sublime",
    chrome: "classic",
    howTo: "Install with Package Control, then pick it with UI: Select Color Scheme.",
  },
  {
    id: "helix",
    name: "Helix",
    shortName: "Helix",
    chrome: "terminal",
    howTo: "Most popular themes ship with Helix. Set theme in config.toml or try them live with :theme.",
  },
  {
    id: "emacs",
    name: "Emacs",
    shortName: "Emacs",
    chrome: "terminal",
    howTo: "Install the package, then call load-theme from your init file.",
  },
  {
    id: "xcode",
    name: "Xcode",
    shortName: "Xcode",
    chrome: "classic",
    howTo: "Copy the .xccolortheme file to ~/Library/Developer/Xcode/UserData/FontAndColorThemes and pick it under Settings → Themes.",
  },
  {
    id: "visualstudio",
    name: "Visual Studio",
    shortName: "Visual Studio",
    chrome: "classic",
    howTo: "Install from Extensions → Manage Extensions, then pick it under Tools → Theme.",
  },
];

const byId = new Map(editors.map((e) => [e.id, e]));

export function getEditor(id: EditorId): Editor {
  const editor = byId.get(id);
  if (!editor) throw new Error(`Unknown editor: ${id}`);
  return editor;
}

export function isEditorId(value: string): value is EditorId {
  return byId.has(value as EditorId);
}
