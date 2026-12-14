import type { Scheme } from "../../lib/playground";
import { unpackColors } from "../../lib/vars";

export function palette(scheme: Scheme) {
  const colors = unpackColors(scheme.colors);
  if (!colors) throw new Error("Invalid palette");
  return colors;
}

// Only validated RGB values and static identifiers go into Ex commands.
export function highlights(scheme: Scheme) {
  const { ui: u, syntax: s } = palette(scheme);
  const groups: Record<string, string[]> = {
    Normal: [u.fg, u.bg],
    Cursor: [u.bg, u.cursor],
    CursorLine: [u.fg, u.line],
    LineNr: [u.muted, u.bg],
    CursorLineNr: [u.accent, u.line],
    NonText: [u.muted, u.bg],
    StatusLine: [u.bg, u.accent],
    Visual: [u.fg, u.selection],
    Search: [u.bg, u.yellow],
    Comment: [s.comment],
    Constant: [s.constant],
    String: [s.string],
    Character: [s.string],
    Number: [s.number],
    Float: [s.number],
    Boolean: [s.constant],
    Conditional: [s.keyword],
    Identifier: [s.variable],
    Function: [s.function],
    Statement: [s.keyword],
    Keyword: [s.keyword],
    Operator: [s.operator],
    PreProc: [s.keyword],
    Type: [s.type],
    Special: [s.attribute],
    Delimiter: [s.punctuation],
    Tag: [s.tag],
    Error: [u.red],
    Todo: [u.bg, u.yellow],
  };
  return [
    "set background=" + (scheme.dark ? "dark" : "light"),
    "highlight clear",
    "syntax reset",
    ...Object.entries(groups).map(
      ([key, [fg, bg]]) => "highlight " + key + " gui=NONE guifg=" + fg + " guibg=" + (bg ?? "NONE"),
    ),
  ].join("\n");
}
