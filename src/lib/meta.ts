import type { Editor, Family, Variant } from "./types";

function list(names: string[]): string {
  if (names.length <= 1) return names.join("");
  return `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`;
}

export function detailMeta(family: Family, variant: Variant, editors: Editor[]): { title: string; description: string } {
  const name = variant.name === family.name ? family.name : `${family.name} ${variant.name}`;
  const where = list(editors.map((e) => e.shortName));
  return {
    title: `${name} theme`,
    description: `${name} is a ${variant.kind} color theme by ${family.author} for ${where}. See it in each editor, copy the palette and install it.`,
  };
}
