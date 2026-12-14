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
  "catppuccin/macchiato": "https://terminalthemes.com/themes/catppuccin-macchiato",
  "catppuccin/frappe": "https://terminalthemes.com/themes/catppuccin-frappe",
  "catppuccin/latte": "https://terminalthemes.com/themes/catppuccin-latte",
  "dracula/dracula": "https://terminalthemes.com/themes/dracula",
  "nord/nord": "https://terminalthemes.com/themes/nord",
  "gruvbox/dark-medium": "https://terminalthemes.com/themes/gruvbox-dark",
  "gruvbox/light-medium": "https://terminalthemes.com/themes/gruvbox-light",
  "tokyo-night/night": "https://terminalthemes.com/themes/tokyonight",
  "tokyo-night/storm": "https://terminalthemes.com/themes/tokyonight-storm",
  "rose-pine/main": "https://terminalthemes.com/themes/rose-pine",
  "rose-pine/moon": "https://terminalthemes.com/themes/rose-pine-moon",
  "rose-pine/dawn": "https://terminalthemes.com/themes/rose-pine-dawn",
  "kanagawa/wave": "https://terminalthemes.com/themes/kanagawa-wave",
  "kanagawa/dragon": "https://terminalthemes.com/themes/kanagawa-dragon",
  "ayu/mirage": "https://terminalthemes.com/themes/ayu-mirage",
  "ayu/dark": "https://terminalthemes.com/themes/ayu",
  "night-owl/night-owl": "https://terminalthemes.com/themes/night-owl",
  "solarized/dark": "https://terminalthemes.com/themes/iterm2-solarized-dark",
  "solarized/light": "https://terminalthemes.com/themes/iterm2-solarized-light",
  "one/dark": "https://terminalthemes.com/themes/atom-one-dark",
};

/** The TerminalThemes page for this variant, when the pilot lists a match. */
export function terminalThemeUrl(familySlug: string, variantSlug: string): string | undefined {
  return terminalThemes[`${familySlug}/${variantSlug}`];
}
