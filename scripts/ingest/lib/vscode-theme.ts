import { parse as parseJsonc } from "jsonc-parser";
import { parse as parsePlist } from "plist";
import { posix } from "node:path";
import type { Kind } from "../../../src/lib/types.ts";
import { finishVariant, normColor, type ExtractedVariant } from "./palette.ts";
import { ScopeResolver, type TmRule } from "./textmate.ts";

export type FileLoader = (path: string) => string | undefined;

interface VsTheme {
  include?: string;
  type?: string;
  colors?: Record<string, unknown>;
  tokenColors?: TmRule[] | string;
  settings?: TmRule[];
}

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}

/** Parse a .tmTheme (plist) file into its rules. */
export function parseTmTheme(text: string): { name?: string; rules: TmRule[] } {
  const data = parsePlist(text);
  if (!isRecord(data)) return { rules: [] };
  const settings: Record<string, unknown>[] = [];
  for (const s of Array.isArray(data.settings) ? data.settings : []) if (isRecord(s)) settings.push(s);
  const rules: TmRule[] = settings.map((s) => ({
    scope: typeof s.scope === "string" ? s.scope : undefined,
    settings: isRecord(s.settings) ? s.settings : {},
  }));
  return { name: typeof data.name === "string" ? data.name : undefined, rules };
}

function loadTheme(load: FileLoader, path: string, depth = 0): { colors: Record<string, unknown>; rules: TmRule[]; type?: string } {
  const text = load(path);
  if (text === undefined || depth > 5) return { colors: {}, rules: [] };
  if (/\.tmTheme$/i.test(path) || text.trimStart().startsWith("<?xml")) {
    return { colors: {}, rules: parseTmTheme(text).rules };
  }
  const json: unknown = parseJsonc(text, undefined, { allowTrailingComma: true });
  if (!isRecord(json)) return { colors: {}, rules: [] };
  const theme = json as VsTheme;

  let base: { colors: Record<string, unknown>; rules: TmRule[]; type?: string } = { colors: {}, rules: [] };
  if (typeof theme.include === "string") {
    base = loadTheme(load, posix.join(posix.dirname(path), theme.include), depth + 1);
  }

  let rules: TmRule[] = [];
  if (typeof theme.tokenColors === "string") {
    const tm = load(posix.join(posix.dirname(path), theme.tokenColors));
    if (tm) rules = tm.trimStart().startsWith("<") ? parseTmTheme(tm).rules : (parseJsonc(tm) as { tokenColors?: TmRule[] })?.tokenColors ?? [];
  } else if (Array.isArray(theme.tokenColors)) {
    rules = theme.tokenColors.filter(isRecord);
  } else if (Array.isArray(theme.settings)) {
    rules = theme.settings.filter(isRecord);
  }

  return {
    colors: { ...base.colors, ...(isRecord(theme.colors) ? theme.colors : {}) },
    rules: [...base.rules, ...rules],
    type: typeof theme.type === "string" ? theme.type : base.type,
  };
}

/**
 * Convert one contributed VS Code color theme.
 * `uiTheme` is the contribution's "vs" / "vs-dark" / "hc-black" / "hc-light".
 */
export function convertVsCodeTheme(load: FileLoader, path: string, label: string, uiTheme?: string): ExtractedVariant | null {
  const { colors: raw, rules, type } = loadTheme(load, path);
  const c = (key: string) => normColor(raw[key]);
  const tm = new ScopeResolver(rules);

  const declared = (uiTheme ?? type ?? "").toLowerCase();
  const kind: Kind | undefined = declared === "vs" || declared === "light" || declared === "hc-light" ? "light" : declared ? "dark" : undefined;
  const defaultBg = kind === "light" ? "#ffffff" : "#1e1e1e";
  const defaultFg = kind === "light" ? "#000000" : "#d4d4d4";

  const bg = c("editor.background") ?? tm.globalBg ?? defaultBg;
  const fg = c("editor.foreground") ?? tm.globalFg ?? c("foreground") ?? defaultFg;
  const syntax = tm.syntax();

  return finishVariant({
    name: label,
    kind,
    ui: {
      bg,
      fg,
      sidebar: c("sideBar.background"),
      panel: c("panel.background") ?? c("terminal.background"),
      muted: c("editorLineNumber.foreground"),
      border: c("sideBar.border") ?? c("editorGroup.border") ?? c("panel.border") ?? c("contrastBorder"),
      selection: c("editor.selectionBackground") ?? tm.globalSelection,
      line: c("editor.lineHighlightBackground") ?? tm.globalLine,
      cursor: c("editorCursor.foreground") ?? tm.globalCaret,
      accent: c("focusBorder") ?? c("button.background") ?? c("activityBarBadge.background") ?? c("statusBarItem.remoteBackground"),
      red: c("terminal.ansiRed") ?? c("errorForeground") ?? c("editorError.foreground"),
      green: c("terminal.ansiGreen") ?? c("gitDecoration.addedResourceForeground"),
      yellow: c("terminal.ansiYellow") ?? c("editorWarning.foreground"),
      blue: c("terminal.ansiBlue"),
      magenta: c("terminal.ansiMagenta"),
      cyan: c("terminal.ansiCyan"),
    },
    syntax,
  });
}
