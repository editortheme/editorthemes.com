import { defineConfig } from "astro/config";

export default defineConfig({
  site: "https://editorthemes.com",
  trailingSlash: "never",
  build: { format: "directory" },
  prefetch: { prefetchAll: false, defaultStrategy: "hover" },
});
