/**
 * Query-string redirects for theme pages.
 *
 * The site is static. `/themes/atom-one?editor=vscode` matches the same asset as
 * `/themes/atom-one`, so Astro never sees `editor` at request time, and Cloudflare
 * asset redirects cannot match query strings. This worker runs first for `/themes/*`
 * and sends known editor variants to their canonical URLs.
 *
 * Editor ids must match `src/data/editors.ts`.
 */

const EDITORS = new Set([
  "vscode",
  "jetbrains",
  "zed",
  "neovim",
  "vim",
  "sublime",
  "helix",
  "emacs",
  "xcode",
  "visualstudio",
]);

interface Env {
  ASSETS: {
    fetch(input: Request): Promise<Response>;
  };
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    const editor = url.searchParams.get("editor");
    const match = url.pathname.match(/^\/themes\/([^/]+)(?:\/([^/]+))?\/?$/);
    const family = match?.[1];
    const variant = match?.[2];

    if ((request.method === "GET" || request.method === "HEAD") && editor && EDITORS.has(editor) && family) {
      const dest = new URL(`/editors/${editor}/${family}${variant ? `/${variant}` : ""}`, url.origin);
      const probe = await env.ASSETS.fetch(new Request(dest, { method: "GET" }));
      if (probe.ok) return Response.redirect(dest.toString(), 301);
    }

    return env.ASSETS.fetch(request);
  },
};
