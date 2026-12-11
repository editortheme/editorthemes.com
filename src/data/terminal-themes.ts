/**
 * Matching terminal color schemes on TerminalThemes (https://terminalthemes.com).
 *
 * Keys are `familySlug/variantSlug` from the curated themes in `src/data/themes`.
 * Add a row when another theme has a terminal counterpart worth linking.
 * Theme pages and the site footer render these with `rel="noopener"`.
 */
export const TERMINAL_THEMES_NAME = "TerminalThemes";

/** Directory of terminal color schemes. Linked from the site footer. */
export const TERMINAL_THEMES_URL = "https://terminalthemes.com";

export const terminalThemes: Record<string, string> = {
  "catppuccin/mocha": "https://terminalthemes.com/themes/catppuccin-mocha",
};

/** The TerminalThemes page for this variant, when the pilot lists a match. */
export function terminalThemeUrl(familySlug: string, variantSlug: string): string | undefined {
  return terminalThemes[`${familySlug}/${variantSlug}`];
}
