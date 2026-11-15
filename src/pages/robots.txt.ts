import type { APIRoute } from "astro";

export const GET: APIRoute = ({ site }) => {
  const sitemap = new URL("/sitemap.xml", site ?? "https://editorthemes.com").toString();
  // /data holds the browse index and preview fragments, not pages.
  return new Response(`User-agent: *\nDisallow: /data/\n\nSitemap: ${sitemap}\n`, { headers: { "content-type": "text/plain" } });
};
