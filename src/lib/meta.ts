import { fullName, variantUrl } from "../data";
import { familySeoOverrides } from "../data/seo";
import type { Editor, Family, Variant } from "./types";

function list(names: string[]): string {
  if (names.length <= 1) return names.join("");
  return `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`;
}

export function detailMeta(family: Family, variant: Variant, editors: Editor[]): { title: string; description: string } {
  // Slugs such as "constructor" exist, so this cannot be a plain inherited property lookup.
  const override = variant.slug === family.defaultVariant && Object.hasOwn(familySeoOverrides, family.slug) ? familySeoOverrides[family.slug] : undefined;
  if (override) return { title: override.title, description: override.description };
  const name = fullName(family, variant);
  const where = list(editors.map((e) => e.shortName));
  return {
    title: `${name} theme`,
    description: `${name} is a ${variant.kind} color theme by ${family.author} for ${where}. See it in each editor, copy the palette and install it.`,
  };
}

export function detailMetaForEditor(family: Family, variant: Variant, editor: Editor): { title: string; description: string } {
  const name = fullName(family, variant);
  
  // For JetBrains, mention specific IDEs that people search for
  let editorName = editor.shortName;
  let editorDescriptor = editor.name;
  if (editor.id === "jetbrains") {
    editorName = "JetBrains IDEs";
    editorDescriptor = "IntelliJ IDEA, WebStorm, PyCharm, CLion, GoLand and other JetBrains IDEs";
  }
  
  // Title format: "Theme Name for Editor" (under 60 chars)
  const title = `${name} for ${editorName}`;
  
  // Description mentions the specific editor and what you can do (under 155 chars)
  const description = `Install ${name}, a ${variant.kind} ${family.name} theme for ${editorDescriptor}. Live preview, color palette and install instructions.`;
  
  return { title, description };
}

export function detailStructuredData(family: Family, variant: Variant, editors: Editor[], site: URL | undefined): Record<string, unknown>[] {
  const base = site ?? new URL("https://editorthemes.com");
  const url = new URL(variantUrl(family, variant), base).href;
  const familyUrl = new URL(`/themes/${family.slug}`, base).href;
  const crumbs = [
    { name: "Themes", item: new URL("/themes", base).href },
    { name: family.name, item: familyUrl },
    ...(variant.slug === family.defaultVariant ? [] : [{ name: fullName(family, variant), item: url }]),
  ];
  return [
    {
      "@type": "CreativeWork", "@id": `${url}#theme`, url,
      name: fullName(family, variant), description: detailMeta(family, variant, editors).description,
      author: { "@type": "Person", name: family.author },
      keywords: [...family.tags, ...editors.map((e) => e.name)].join(", "),
      mainEntityOfPage: { "@id": url },
      ...(family.repo || family.homepage ? { sameAs: [family.homepage, family.repo].filter(Boolean) } : {}),
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: crumbs.map((crumb, i) => ({ "@type": "ListItem", position: i + 1, ...crumb })),
    },
  ];
}
