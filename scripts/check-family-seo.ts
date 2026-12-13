/**
 * Check per-family SEO overrides against the families the site actually builds.
 *
 * Kept separate from check-themes.ts: loading src/data/index.ts applies marketplace
 * popularity patches onto the curated objects, which that script still needs to see raw.
 */
import { register } from "node:module";

register("./ingest/lib/resolve-ts.ts", import.meta.url);
const { validateFamilySeo } = await import("../src/lib/family-seo.ts");

const problems = validateFamilySeo();
if (problems.length) {
  console.error(`Found ${problems.length} SEO problem${problems.length === 1 ? "" : "s"}:\n`);
  for (const problem of problems) console.error(`  ${problem}`);
  process.exit(1);
}
console.log("Family SEO overrides match the theme data.");
