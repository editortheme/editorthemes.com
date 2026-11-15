import type { APIRoute } from "astro";
import { editors, getFamilies, variantUrl } from "../data";

/** Every page on the site: about 13,000 URLs, under the 50,000 a single sitemap may hold. */
export const GET: APIRoute = ({ site }) => {
  const base = site?.toString().replace(/\/$/, "") ?? "https://editorthemes.com";
  const paths = ["/", "/editors", ...editors.map((e) => `/editors/${e.id}`)];
  for (const f of getFamilies()) for (const v of f.variants) paths.push(variantUrl(f, v));
  const escape = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
  const body = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...paths.map((p) => `<url><loc>${escape(base + p)}</loc></url>`),
    "</urlset>",
  ].join("\n");
  return new Response(body, { headers: { "content-type": "application/xml" } });
};
