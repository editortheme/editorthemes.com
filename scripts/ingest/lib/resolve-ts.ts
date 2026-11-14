/** Lets Node load the site's sources, which import siblings without the .ts extension. */
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";

interface Context {
  parentURL?: string;
}
type Next = (specifier: string, context: Context) => Promise<{ url: string }>;

export async function resolve(specifier: string, context: Context, next: Next): Promise<{ url: string }> {
  if ((specifier.startsWith("./") || specifier.startsWith("../")) && !/\.\w+$/.test(specifier) && context.parentURL) {
    const url = new URL(`${specifier}.ts`, context.parentURL);
    if (existsSync(fileURLToPath(url))) return next(url.href, context);
    const index = new URL(`${specifier}/index.ts`, context.parentURL);
    if (existsSync(fileURLToPath(index))) return next(index.href, context);
  }
  return next(specifier, context);
}
