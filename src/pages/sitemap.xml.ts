import type { APIRoute } from "astro";
import { editors, editorsFor, getFamilies, variantUrl } from "../data";
import { directoryPageCount, directoryUrl } from "../lib/directory";

/** Every page on the site: now includes editor-specific theme pages for better SEO. */
export const GET: APIRoute = ({ site }) => {
  const base = site?.toString().replace(/\/$/, "") ?? "https://editorthemes.com";
  const paths = ["/", "/editors", ...editors.map((e) => `/editors/${e.id}`)];
  paths.push(...Array.from({ length: directoryPageCount }, (_, i) => directoryUrl(i + 1)));
  
  // Add all theme pages (default variant and non-default variants)
  for (const f of getFamilies()) {
    for (const v of f.variants) {
      paths.push(variantUrl(f, v));
    }
    
    // Add editor-specific theme pages for SEO
    const availableEditors = editorsFor(f);
    for (const editor of availableEditors) {
      // Default variant for each editor
      paths.push(`/editors/${editor.id}/${f.slug}`);
      
      // Non-default variants for each editor
      for (const v of f.variants) {
        if (v.slug !== f.defaultVariant) {
          paths.push(`/editors/${editor.id}/${f.slug}/${v.slug}`);
        }
      }
    }
  }
  
  const escape = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
  const body = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...paths.map((p) => `<url><loc>${escape(base + p)}</loc></url>`),
    "</urlset>",
  ].join("\n");
  return new Response(body, { headers: { "content-type": "application/xml" } });
};
