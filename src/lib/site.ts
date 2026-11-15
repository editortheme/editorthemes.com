/** The site's GitHub repository, where people can suggest and add themes. */
export const REPO = "https://github.com/editortheme/editorthemes.com";

export const ADD_THEME_URL = `${REPO}/blob/main/CONTRIBUTING.md`;

/** A new issue for a theme page, with the theme already filled in. */
export function fixThemeUrl(name: string, pageUrl: string): string {
  const params = new URLSearchParams({ template: "fix-theme.yml", title: `${name}: `, theme: pageUrl });
  return `${REPO}/issues/new?${params}`;
}
