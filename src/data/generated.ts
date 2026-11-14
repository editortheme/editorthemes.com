/**
 * Families collected from the editor marketplaces by `scripts/ingest`, plus patches that
 * fill in real popularity and extra ports for the hand-curated families.
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { EditorId, Kind, Port, PortKind, Pricing, SyntaxColors, UiColors } from "../lib/types";
import { defineFamily, type FamilyInput, type VariantInput } from "./define";

const DIR = join(process.cwd(), "src", "data", "generated");

type Json = Record<string, unknown>;

function isRecord(v: unknown): v is Json {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}

const str = (v: unknown): string | undefined => (typeof v === "string" && v !== "" ? v : undefined);
const records = (v: unknown): Json[] => (Array.isArray(v) ? v.filter(isRecord) : []);

function readJson(name: string): unknown {
  try {
    return JSON.parse(readFileSync(join(DIR, name), "utf8"));
  } catch {
    return undefined;
  }
}

const EDITORS = new Set<string>(["vscode", "jetbrains", "zed", "neovim", "vim", "sublime", "helix", "emacs", "xcode", "visualstudio"]);
const PORT_KINDS = new Set<string>(["marketplace", "plugin", "extension", "repo", "package", "builtin"]);
const isEditor = (v: unknown): v is EditorId => typeof v === "string" && EDITORS.has(v);
const isPortKind = (v: unknown): v is PortKind => typeof v === "string" && PORT_KINDS.has(v);
const isKind = (v: unknown): v is Kind => v === "dark" || v === "light";

function pricing(v: unknown): Pricing | undefined {
  if (!isRecord(v)) return undefined;
  const url = str(v.url) ?? "";
  if (v.model === "paid") return { model: "paid", price: str(v.price) ?? "Paid", url };
  if (v.model === "freemium") return { model: "freemium", note: str(v.note) ?? "Paid features", url };
  return undefined;
}

function port(v: Json): Port | null {
  if (!isEditor(v.editor) || !isPortKind(v.kind)) return null;
  const names = isRecord(v.variantNames)
    ? Object.fromEntries(Object.entries(v.variantNames).filter((e): e is [string, string] => typeof e[1] === "string"))
    : undefined;
  return {
    editor: v.editor,
    kind: v.kind,
    id: str(v.id),
    searchName: str(v.searchName),
    url: str(v.url),
    activate: str(v.activate),
    variantNames: names && Object.keys(names).length ? names : undefined,
    // A port is free unless its marketplace says otherwise; it must not inherit a paid family price.
    pricing: pricing(v.pricing) ?? { model: "free" },
  };
}

const UI_KEYS = ["sidebar", "panel", "muted", "border", "selection", "line", "cursor", "accent", "red", "green", "yellow", "blue", "magenta", "cyan"] as const;
const HEX = /^#[0-9a-f]{6}([0-9a-f]{2})?$/i;
const hex = (v: unknown): string | undefined => (typeof v === "string" && HEX.test(v) ? v : undefined);

function variant(v: Json): VariantInput | null {
  const ui = isRecord(v.ui) ? v.ui : {};
  const s = isRecord(v.syntax) ? v.syntax : {};
  const bg = hex(ui.bg);
  const fg = hex(ui.fg);
  const slug = str(v.slug);
  if (!bg || !fg || !slug || !isKind(v.kind)) return null;
  const outUi: Pick<UiColors, "bg" | "fg"> & Partial<UiColors> = { bg, fg };
  for (const k of UI_KEYS) {
    const c = hex(ui[k]);
    if (c) outUi[k] = c;
  }
  const c = (k: keyof SyntaxColors) => hex(s[k]) ?? fg;
  const syntax: SyntaxColors = {
    comment: c("comment"),
    keyword: c("keyword"),
    string: c("string"),
    number: c("number"),
    function: c("function"),
    type: c("type"),
    variable: c("variable"),
    constant: c("constant"),
    operator: c("operator"),
    tag: c("tag"),
    attribute: c("attribute"),
    punctuation: c("punctuation"),
  };
  return { slug, name: str(v.name) ?? slug, kind: v.kind, ui: outUi, syntax };
}

const githubUrl = (repo: string | undefined) => (repo ? (repo.startsWith("http") ? repo : `https://github.com/${repo}`) : undefined);

/** Generated families, skipping any whose slug a curated family already uses. */
export function generatedFamilies(taken: Set<string>): ReturnType<typeof defineFamily>[] {
  const out: ReturnType<typeof defineFamily>[] = [];
  for (const f of records(readJson("families.json"))) {
    const slug = str(f.slug);
    if (!slug || taken.has(slug)) continue;
    const variants = records(f.variants)
      .map(variant)
      .filter((v): v is VariantInput => v !== null);
    const ports = records(f.ports)
      .map(port)
      .filter((p): p is Port => p !== null);
    if (!variants.length || !ports.length) continue;
    const input: FamilyInput = {
      slug,
      name: str(f.name) ?? slug,
      author: str(f.author) ?? "Unknown",
      description: str(f.description) ?? "",
      repo: githubUrl(str(f.repo)),
      homepage: str(f.homepage),
      license: str(f.license)?.replace(/^see license.*$/i, "") || undefined,
      popularity: typeof f.popularity === "number" ? f.popularity : 0,
      pricing: pricing(f.pricing),
      defaultVariant: variants.some((v) => v.slug === f.defaultVariant) ? str(f.defaultVariant) : undefined,
      variants,
      ports,
    };
    taken.add(slug);
    out.push(defineFamily(input));
  }
  return out;
}

export interface CuratedPatch {
  popularity?: number;
  ports: Port[];
}

/** Real popularity and ports for editors a curated family didn't list yet, keyed by family slug. */
export function curatedPatches(): Map<string, CuratedPatch> {
  const data = readJson("curated.json");
  const out = new Map<string, CuratedPatch>();
  if (!isRecord(data)) return out;
  for (const [slug, patch] of Object.entries(data)) {
    if (!isRecord(patch)) continue;
    out.set(slug, {
      popularity: typeof patch.popularity === "number" && patch.popularity > 0 ? patch.popularity : undefined,
      ports: records(patch.ports)
        .map(port)
        .filter((p): p is Port => p !== null),
    });
  }
  return out;
}
