import { defineConfig } from "astro/config";

// Mirror the playground-only Cloudflare headers in dev and preview.
function isolatePlayground(server) {
  server.middlewares.use("/playground", (_req, res, next) => {
    res.setHeader("Cross-Origin-Opener-Policy", "same-origin");
    res.setHeader("Cross-Origin-Embedder-Policy", "require-corp");
    next();
  });
}

export default defineConfig({
  vite: {
    plugins: [{
      name: "playground-isolation",
      configureServer: isolatePlayground,
      configurePreviewServer: isolatePlayground,
    }],
  },
  site: "https://editorthemes.com",
  trailingSlash: "never",
  build: { format: "directory" },
  prefetch: { prefetchAll: false, defaultStrategy: "hover" },
});
