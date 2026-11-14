/** The compact theme index the browse pages load to filter and render cards in the browser. */
import type { EditorId, Kind, Pricing, Tone } from "./types";

/** Variant: slug, name, kind, tone, packed colors (see `packColors`). */
export type BrowseVariant = [string, string, Kind, Tone, string];

export interface BrowseFamily {
  /** slug */
  s: string;
  /** name */
  n: string;
  /** author */
  a: string;
  /** editors, as indexes into `BrowseData.editors` */
  e: number[];
  /** pricing model */
  p: Pricing["model"];
  /** pricing model per editor, where a port overrides the family's */
  pe?: Record<string, Pricing["model"]>;
  /** featured */
  f?: 1;
  /** index of the default variant */
  d: number;
  /** extra search words: tags */
  t?: string;
  v: BrowseVariant[];
}

export interface BrowseData {
  editors: { id: EditorId; short: string; name: string }[];
  /** Families, most popular first. */
  families: BrowseFamily[];
}
