import { editorsFor, getFamilies, getFamily, hasEditor, variantUrl } from "../data";
import {
  familySeoOverrides,
  popularThemeSlugs,
  relatedThemeSlugs,
  themeLinkLabels,
  type FamilySeoOverride,
  type SeoInline,
} from "../data/seo";
import type { EditorId, Family } from "./types";

const TITLE_MAX = 60;
const DESCRIPTION_MAX = 155;

export interface AboutFaq {
  question: string;
  answer: SeoInline[];
}

export interface FamilyAbout {
  heading: string;
  faqHeading: string;
  intro: SeoInline[][];
  faqs: AboutFaq[];
}

export interface RelatedThemeLink {
  href: string;
  label: string;
  note: string;
}

export interface ThemeLink {
  href: string;
  label: string;
}

export function inlineText(parts: SeoInline[]): string {
  return parts.map((part) => part.text).join("");
}

function joinList(names: string[]): string {
  if (names.length <= 1) return names.join("");
  return `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`;
}

function joinLinked(items: SeoInline[], prefix: string, suffix: string): SeoInline[] {
  const parts: SeoInline[] = [];
  if (prefix) parts.push({ text: prefix });
  items.forEach((item, i) => {
    if (i > 0) parts.push({ text: i === items.length - 1 ? " and " : ", " });
    parts.push(item);
  });
  if (suffix) parts.push({ text: suffix });
  return parts;
}

export function themeLinkLabel(slug: string): string {
  // Slugs such as "constructor" exist, so this cannot be a plain inherited property lookup.
  if (Object.hasOwn(familySeoOverrides, slug)) return familySeoOverrides[slug]?.linkLabel || getFamily(slug).name;
  if (Object.hasOwn(themeLinkLabels, slug)) return themeLinkLabels[slug] || getFamily(slug).name;
  return getFamily(slug).name;
}

function editorLinks(family: Family): SeoInline[] {
  return editorsFor(family).map((editor) => ({
    text: editor.shortName,
    href: `/editors/${editor.id}/${family.slug}`,
  }));
}

function editorSentence(family: Family): SeoInline[] {
  const n = editorsFor(family).length;
  const tail = n === 1 ? ", with a preview and install steps." : ", with a preview and install steps for each editor.";
  return joinLinked(editorLinks(family), `It is available for ${n} ${n === 1 ? "editor" : "editors"}: `, tail);
}

function variantSentence(family: Family): SeoInline[] {
  const dark = family.variants.filter((variant) => variant.kind === "dark").length;
  const light = family.variants.filter((variant) => variant.kind === "light").length;
  const n = family.variants.length;
  const mixed = dark > 0 && light > 0;
  const items = family.variants.map((variant) => ({
    text: mixed ? `${variant.name} (${variant.kind})` : variant.name,
    href: variant.slug === family.defaultVariant ? undefined : variantUrl(family, variant),
  }));
  const kind = light > 0 ? "light" : "dark";
  const prefix = mixed ? `${n} variants, in dark and light: ` : `${n} ${kind} ${n === 1 ? "variant" : "variants"}: `;
  return joinLinked(items, prefix, ".");
}

function editorAnswer(family: Family): SeoInline[] {
  const editors = editorsFor(family);
  const items = editors.map((editor) => ({
    text: editor.name,
    href: `/editors/${editor.id}/${family.slug}`,
  }));
  const n = editors.length;
  return joinLinked(items, `The ${family.name} theme is available for ${n} ${n === 1 ? "editor" : "editors"}: `, ".");
}

function lightAnswer(family: Family): SeoInline[] {
  const dark = family.variants.filter((variant) => variant.kind === "dark");
  const light = family.variants.filter((variant) => variant.kind === "light");
  const mixed = dark.length > 0 && light.length > 0;
  const n = family.variants.length;
  const items = family.variants.map((variant) => ({
    text: mixed ? `${variant.name} (${variant.kind})` : variant.name,
    href: variant.slug === family.defaultVariant ? undefined : variantUrl(family, variant),
  }));
  const all = (kind: "dark" | "light") =>
    n === 1 ? `The only variant is ${kind}: ` : n === 2 ? `Both variants are ${kind}: ` : `All ${n} variants are ${kind}: `;
  const prefix = mixed
    ? "Yes. Dark and light variants are both listed: "
    : `${light.length === 0 ? "No light variant is listed. " : "No dark variant is listed. "}${all(light.length === 0 ? "dark" : "light")}`;
  return joinLinked(items, prefix, ".");
}

function installAnswer(family: Family): SeoInline[] {
  return [
    {
      text: `To install the ${family.name} theme, select an editor on this page and follow the install section under the preview. It names where to get the theme and how to turn it on.`,
    },
  ];
}

function supportNote(family: Family): string {
  const names = editorsFor(family).map((editor) => editor.shortName);
  const editorText = names.length <= 4 ? joinList(names) : `${names.slice(0, 3).join(", ")} and ${names.length - 3} more`;
  const n = family.variants.length;
  return `${n} ${n === 1 ? "variant" : "variants"} · ${editorText}`;
}

/** Intro, editor links and FAQ for a family page that has an override. Undefined for every other family. */
export function familyAbout(family: Family): FamilyAbout | undefined {
  if (!Object.hasOwn(familySeoOverrides, family.slug)) return undefined;
  const copy = familySeoOverrides[family.slug];
  if (!copy) return undefined;
  return {
    heading: `About the ${copy.linkLabel}`,
    faqHeading: `Questions about the ${copy.linkLabel}`,
    intro: [...copy.intro, editorSentence(family), variantSentence(family)],
    faqs: faqsFor(family, copy),
  };
}

function faqsFor(family: Family, copy: FamilySeoOverride): AboutFaq[] {
  return [
    { question: copy.whatQuestion, answer: copy.intro[0] ?? [] },
    { question: copy.editorsQuestion, answer: editorAnswer(family) },
    { question: copy.lightQuestion, answer: lightAnswer(family) },
    { question: copy.installQuestion, answer: installAnswer(family) },
  ];
}

export function faqStructuredData(about: FamilyAbout, pageUrl: string): Record<string, unknown>[] {
  if (!about.faqs.length) return [];
  return [
    {
      "@type": "FAQPage",
      "@id": `${pageUrl}#faq`,
      url: pageUrl,
      mainEntity: about.faqs.map((faq) => ({
        "@type": "Question",
        name: faq.question,
        acceptedAnswer: { "@type": "Answer", text: inlineText(faq.answer) },
      })),
    },
  ];
}

export function relatedThemeLinks(family: Family): RelatedThemeLink[] {
  if (!relatedThemeSlugs.includes(family.slug)) return [];
  return relatedThemeSlugs
    .filter((slug) => slug !== family.slug)
    .map((slug) => {
      const other = getFamily(slug);
      return { href: `/themes/${slug}`, label: themeLinkLabel(slug), note: supportNote(other) };
    });
}

/** Descriptive link from an editor-specific page back to the family page. */
export function familyHubLink(family: Family): ThemeLink | undefined {
  if (!relatedThemeSlugs.includes(family.slug)) return undefined;
  const names = editorsFor(family).map((editor) => editor.shortName);
  return { href: `/themes/${family.slug}`, label: `${themeLinkLabel(family.slug)} for ${joinList(names)}` };
}

export function popularThemeLinks(editor?: EditorId): ThemeLink[] {
  return popularThemeSlugs.flatMap((slug) => {
    const family = getFamily(slug);
    if (editor && !hasEditor(family, editor)) return [];
    return [{ href: `/themes/${family.slug}`, label: themeLinkLabel(slug) }];
  });
}

function walkInlines(parts: SeoInline[], known: Set<string>, problems: string[], where: string): void {
  for (const part of parts) {
    if (!part.text) problems.push(`${where}: empty text run`);
    if (!part.href) continue;
    if (!part.href.startsWith("/themes/")) problems.push(`${where}: ${part.href} should be an internal theme URL`);
    const slug = part.href.split("/")[2];
    if (!slug || !known.has(slug)) problems.push(`${where}: unknown theme ${part.href}`);
  }
}

/** Problems in the SEO overrides, checked against the families actually built. */
export function validateFamilySeo(): string[] {
  const problems: string[] = [];
  const families = getFamilies();
  const known = new Set(families.map((family) => family.slug));

  for (const [slug, copy] of Object.entries(familySeoOverrides)) {
    const family = families.find((item) => item.slug === slug);
    if (!family) {
      problems.push(`${slug}: SEO override has no matching family`);
      continue;
    }
    const where = `${slug} SEO`;
    if (copy.title.length > TITLE_MAX) problems.push(`${where}: title is ${copy.title.length} characters (max ${TITLE_MAX})`);
    if (copy.description.length > DESCRIPTION_MAX) {
      problems.push(`${where}: description is ${copy.description.length} characters (max ${DESCRIPTION_MAX})`);
    }
    for (const phrase of copy.titleIncludes) {
      if (!copy.title.includes(phrase)) problems.push(`${where}: title is missing "${phrase}"`);
    }
    const editors = editorsFor(family).length;
    const variants = family.variants.length;
    if (!copy.description.includes(`${editors} editor`)) {
      problems.push(`${where}: description should mention ${editors} editor${editors === 1 ? "" : "s"} from the ports`);
    }
    if (!copy.description.includes(`${variants} variant`)) {
      problems.push(`${where}: description should mention ${variants} variant${variants === 1 ? "" : "s"} from the data`);
    }
    if (!copy.intro.length || !copy.intro[0]?.length) problems.push(`${where}: intro is empty`);
    if (!copy.linkLabel.trim()) problems.push(`${where}: link label is empty`);
    for (const question of [copy.whatQuestion, copy.editorsQuestion, copy.lightQuestion, copy.installQuestion]) {
      if (!question.endsWith("?")) problems.push(`${where}: question should end with a question mark: ${question}`);
    }
    if (!relatedThemeSlugs.includes(slug)) problems.push(`${where}: add it to relatedThemeSlugs so editor pages link back`);
    copy.intro.forEach((paragraph, i) => walkInlines(paragraph, known, problems, `${where} intro ${i + 1}`));
  }

  for (const slug of [...relatedThemeSlugs, ...popularThemeSlugs]) {
    if (!known.has(slug)) {
      problems.push(`SEO links: unknown family ${slug}`);
      continue;
    }
    if (!themeLinkLabel(slug).trim()) problems.push(`SEO links: ${slug} has no anchor text`);
  }
  for (const slug of popularThemeSlugs) {
    if (!relatedThemeSlugs.includes(slug)) problems.push(`${slug}: popular themes should also be in the related set`);
  }
  return problems;
}
