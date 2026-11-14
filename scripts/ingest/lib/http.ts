import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

export const CACHE = join(import.meta.dirname, "../../../.cache/ingest");

const USER_AGENT = "editorthemes-ingest/1.0 (+https://editorthemes.com)";

function cachePath(key: string, ext: string): string {
  const hash = createHash("sha1").update(key).digest("hex");
  return join(CACHE, "http", hash.slice(0, 2), hash + ext);
}

export interface FetchOptions {
  method?: string;
  headers?: Record<string, string>;
  body?: string;
  /** Re-use a cached response younger than this many hours. Default: forever. */
  maxAgeHours?: number;
  /** Responses with these statuses are cached as "missing" instead of throwing. */
  missingOn?: number[];
  /** Set to false for large one-off downloads whose processed result is cached instead. */
  cache?: boolean;
}

const MISSING = Buffer.from("\u0000__missing__");

function sleep(ms: number): Promise<void> {
  return new Promise((r) => setTimeout(r, ms));
}

/** GET (or POST) with an on-disk cache and retries. Returns null for a cached or fresh "missing" response. */
export async function fetchBuffer(url: string, options: FetchOptions = {}): Promise<Buffer | null> {
  const key = `${options.method ?? "GET"} ${url} ${options.body ?? ""}`;
  const file = cachePath(key, ".bin");
  const useCache = options.cache !== false;
  if (useCache && existsSync(file)) {
    const fresh = options.maxAgeHours === undefined || Date.now() - statMtime(file) < options.maxAgeHours * 3600_000;
    if (fresh) {
      const buf = readFileSync(file);
      return buf.equals(MISSING) ? null : buf;
    }
  }

  let lastError: unknown;
  for (let attempt = 0; attempt < 5; attempt++) {
    try {
      const res = await fetch(url, {
        method: options.method ?? "GET",
        headers: { "User-Agent": USER_AGENT, ...options.headers },
        body: options.body,
        redirect: "follow",
        signal: AbortSignal.timeout(120_000),
      });
      if (options.missingOn?.includes(res.status)) {
        mkdirSync(dirname(file), { recursive: true });
        writeFileSync(file, MISSING);
        return null;
      }
      if (res.status === 429 || res.status >= 500) {
        const retryAfter = Number(res.headers.get("retry-after")) || 2 ** attempt * 2;
        await sleep(Math.min(retryAfter, 60) * 1000);
        lastError = new Error(`${res.status} for ${url}`);
        continue;
      }
      if (!res.ok) throw new Error(`${res.status} ${res.statusText} for ${url}`);
      const buf = Buffer.from(await res.arrayBuffer());
      if (useCache) {
        mkdirSync(dirname(file), { recursive: true });
        writeFileSync(file, buf);
      }
      return buf;
    } catch (e) {
      lastError = e;
      if (e instanceof Error && /^4\d\d /.test(e.message)) throw e;
      await sleep(2 ** attempt * 1000);
    }
  }
  throw lastError instanceof Error ? lastError : new Error(String(lastError));
}

function statMtime(file: string): number {
  return statSync(file).mtimeMs;
}

export async function fetchText(url: string, options: FetchOptions = {}): Promise<string | null> {
  const buf = await fetchBuffer(url, options);
  return buf ? buf.toString("utf8") : null;
}

export async function fetchJson<T>(url: string, options: FetchOptions = {}): Promise<T | null> {
  const text = await fetchText(url, options);
  return text === null ? null : (JSON.parse(text) as T);
}

/** Run `fn` over `items` with at most `limit` in flight, logging progress. */
export async function pool<T, R>(items: T[], limit: number, label: string, fn: (item: T, index: number) => Promise<R>): Promise<R[]> {
  const out: R[] = new Array(items.length);
  let next = 0;
  let done = 0;
  const started = Date.now();
  async function worker(): Promise<void> {
    while (next < items.length) {
      const i = next++;
      const item = items[i] as T;
      out[i] = await fn(item, i);
      done++;
      if (done % 50 === 0 || done === items.length) {
        const secs = ((Date.now() - started) / 1000).toFixed(0);
        process.stderr.write(`\r${label}: ${done}/${items.length} (${secs}s)   `);
      }
    }
  }
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, worker));
  if (items.length) process.stderr.write("\n");
  return out;
}

export function writeJson(file: string, data: unknown): void {
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, JSON.stringify(data, null, 1) + "\n");
}

export function readJson<T>(file: string): T {
  return JSON.parse(readFileSync(file, "utf8")) as T;
}
