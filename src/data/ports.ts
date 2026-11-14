import type { Port } from "../lib/types";

type Extra = Partial<Omit<Port, "editor" | "kind">>;
type Names = Record<string, string>;

export const vscode = (id: string, extra: Extra = {}): Port => ({ editor: "vscode", kind: "marketplace", id, ...extra });
export const vscodeSearch = (searchName: string, extra: Extra = {}): Port => ({
  editor: "vscode",
  kind: "marketplace",
  searchName,
  ...extra,
});
export const vscodeBuiltin = (extra: Extra = {}): Port => ({ editor: "vscode", kind: "builtin", official: true, ...extra });

export const jetbrains = (searchName: string, extra: Extra = {}): Port => ({
  editor: "jetbrains",
  kind: "plugin",
  searchName,
  ...extra,
});
export const jetbrainsBuiltin = (extra: Extra = {}): Port => ({ editor: "jetbrains", kind: "builtin", official: true, ...extra });

export const zed = (searchName: string, extra: Extra = {}): Port => ({ editor: "zed", kind: "extension", searchName, ...extra });
export const zedBuiltin = (extra: Extra = {}): Port => ({ editor: "zed", kind: "builtin", ...extra });

export const neovim = (id: string, activate: string, variantNames?: Names, extra: Extra = {}): Port => ({
  editor: "neovim",
  kind: "repo",
  id,
  activate,
  variantNames,
  ...extra,
});
export const vim = (id: string, activate: string, variantNames?: Names, extra: Extra = {}): Port => ({
  editor: "vim",
  kind: "repo",
  id,
  activate,
  variantNames,
  ...extra,
});

export const sublime = (searchName: string, extra: Extra = {}): Port => ({ editor: "sublime", kind: "package", searchName, ...extra });
export const sublimeBuiltin = (extra: Extra = {}): Port => ({ editor: "sublime", kind: "builtin", official: true, ...extra });

export const helix = (variantNames: Names, extra: Extra = {}): Port => {
  const first = Object.values(variantNames)[0];
  return { editor: "helix", kind: "builtin", activate: first, variantNames, ...extra };
};

export const emacs = (id: string, activate: string, variantNames?: Names, extra: Extra = {}): Port => ({
  editor: "emacs",
  kind: "repo",
  id,
  activate,
  variantNames,
  ...extra,
});
export const emacsBuiltin = (activate: string, variantNames?: Names): Port => ({
  editor: "emacs",
  kind: "builtin",
  activate,
  variantNames,
});

export const xcode = (id: string, extra: Extra = {}): Port => ({ editor: "xcode", kind: "repo", id, ...extra });
export const xcodeBuiltin = (): Port => ({ editor: "xcode", kind: "builtin", official: true });

export const visualStudio = (id: string, extra: Extra = {}): Port => ({ editor: "visualstudio", kind: "repo", id, ...extra });
