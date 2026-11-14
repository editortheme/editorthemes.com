export type EditorId =
  | "vscode"
  | "jetbrains"
  | "zed"
  | "neovim"
  | "vim"
  | "sublime"
  | "helix"
  | "emacs"
  | "xcode"
  | "visualstudio";

export type Kind = "dark" | "light";

export type Tone = "neutral" | "blue" | "purple" | "green" | "warm";

/** How an editor's mockup is drawn on the detail page. */
export type Chrome = "vscode" | "jetbrains" | "zed" | "terminal" | "classic";

export interface Editor {
  id: EditorId;
  name: string;
  shortName: string;
  chrome: Chrome;
  /** One plain sentence shown on the editor page. */
  howTo: string;
}

export interface UiColors {
  bg: string;
  sidebar: string;
  panel: string;
  fg: string;
  muted: string;
  border: string;
  selection: string;
  line: string;
  cursor: string;
  accent: string;
  red: string;
  green: string;
  yellow: string;
  blue: string;
  magenta: string;
  cyan: string;
}

export interface SyntaxColors {
  comment: string;
  keyword: string;
  string: string;
  number: string;
  function: string;
  type: string;
  variable: string;
  constant: string;
  operator: string;
  tag: string;
  attribute: string;
  punctuation: string;
}

export interface Variant {
  slug: string;
  name: string;
  kind: Kind;
  tone: Tone;
  ui: UiColors;
  syntax: SyntaxColors;
}

export type Pricing =
  | { model: "free" }
  | { model: "paid"; price: string; url: string }
  | { model: "freemium"; note: string; url: string };

export type PortKind = "marketplace" | "plugin" | "extension" | "repo" | "package" | "builtin";

export interface Port {
  editor: EditorId;
  kind: PortKind;
  /** Marketplace id, plugin id, package name or GitHub "owner/repo". */
  id?: string;
  /** Name to search for when there is no stable id. */
  searchName?: string;
  url?: string;
  /** Command or theme name used to activate it, e.g. `colorscheme tokyonight`. */
  activate?: string;
  /** Per-variant activation names, keyed by variant slug. */
  variantNames?: Record<string, string>;
  official?: boolean;
  /** Overrides the family pricing for this editor. */
  pricing?: Pricing;
}

export interface Featured {
  since: string;
  note?: string;
}

export interface Family {
  slug: string;
  name: string;
  author: string;
  description: string;
  repo?: string;
  homepage?: string;
  license?: string;
  tags: string[];
  /** Relative popularity, higher first. Placeholder until real install counts are aggregated. */
  popularity: number;
  pricing: Pricing;
  featured?: Featured;
  defaultVariant: string;
  variants: Variant[];
  ports: Port[];
}
