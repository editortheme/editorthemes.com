import { fullName } from "../data";
import type { Editor, EditorId, Family, Variant } from "./types";

function list(names: string[]): string {
  if (names.length <= 1) return names.join("");
  return `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`;
}

export function detailMeta(family: Family, variant: Variant, editors: Editor[]): { title: string; description: string } {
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
