import type { BundledLanguage } from "shiki";

export interface Mark {
  line: number;
  /** Text on that line to mark; the first occurrence is used. */
  text: string;
}

export interface Snippet {
  id: string;
  label: string;
  lang: BundledLanguage;
  filename: string;
  /** Sibling files shown in the file tree. */
  files: string[];
  /** Lines shown in the small card preview, 1-based and inclusive. */
  preview: [number, number];
  current: number;
  cursor: Mark & { at: "start" | "end" };
  selection: Mark;
  error: Mark & { message: string };
  added: number[];
  modified: number[];
  deletedAfter: number[];
  code: string;
}

export const snippets: Snippet[] = [
  {
    id: "ts",
    label: "TypeScript",
    lang: "typescript",
    filename: "loader.ts",
    files: ["loader.ts", "registry.ts", "types.ts", "index.ts"],
    preview: [7, 18],
    current: 13,
    cursor: { line: 13, text: "JSON.parse(raw)", at: "end" },
    selection: { line: 12, text: "readFile" },
    error: { line: 14, text: "enabled", message: "Property 'enabled' does not exist on type 'Variant'." },
    added: [16, 17],
    modified: [14],
    deletedAfter: [10],
    code: `import { readFile } from "node:fs/promises";
import type { Theme, Variant } from "./types";

const CACHE_TTL = 60_000;
const cache = new Map<string, Theme>();

/** Load a theme and keep it cached for a minute. */
export async function loadTheme(slug: string): Promise<Theme> {
  const cached = cache.get(slug);
  if (cached) return cached;

  const raw = await readFile(\`themes/\${slug}.json\`, "utf8");
  const theme: Theme = JSON.parse(raw);
  theme.variants = theme.variants.filter((v: Variant) => v.enabled);

  cache.set(slug, theme);
  setTimeout(() => cache.delete(slug), CACHE_TTL);
  return theme;
}

export class ThemeRegistry {
  #themes: Theme[] = [];

  register(theme: Theme, isDefault = false): number {
    this.#themes.push({ ...theme, isDefault });
    return this.#themes.length;
  }
}`,
  },
  {
    id: "py",
    label: "Python",
    lang: "python",
    filename: "theme.py",
    files: ["__init__.py", "theme.py", "loader.py", "cli.py"],
    preview: [5, 17],
    current: 17,
    cursor: { line: 17, text: "path.exists()", at: "end" },
    selection: { line: 16, text: "path" },
    error: { line: 14, text: "dict", message: "Expected type arguments for generic class \"dict\"" },
    added: [12],
    modified: [17],
    deletedAfter: [7],
    code: `from dataclasses import dataclass, field
from pathlib import Path
import json

DEFAULT_SIZE = 14


@dataclass
class Theme:
    name: str
    variants: list[str] = field(default_factory=list)
    font_size: int = DEFAULT_SIZE

    def load(self, root: Path) -> dict:
        """Read the theme file from disk."""
        path = root / f"{self.name}.json"
        if not path.exists():
            raise FileNotFoundError(path)
        with path.open(encoding="utf-8") as fh:
            return json.load(fh)

themes = [Theme("nord"), Theme("dracula", ["soft"])]
print(f"Loaded {len(themes)} themes")`,
  },
  {
    id: "rs",
    label: "Rust",
    lang: "rust",
    filename: "theme.rs",
    files: ["main.rs", "theme.rs", "palette.rs", "lib.rs"],
    preview: [4, 16],
    current: 14,
    cursor: { line: 14, text: "fs::read_to_string(path)?", at: "end" },
    selection: { line: 17, text: "Theme" },
    error: { line: 6, text: "name", message: "field `name` is never read" },
    added: [15, 16],
    modified: [11],
    deletedAfter: [8],
    code: `use std::collections::HashMap;
use std::fs;

#[derive(Debug, Clone)]
pub struct Theme {
    pub name: String,
    pub dark: bool,
    colors: HashMap<String, u32>,
}

impl Theme {
    /// Load a theme from a JSON file on disk.
    pub fn load(path: &str) -> Result<Self, std::io::Error> {
        let raw = fs::read_to_string(path)?;
        let dark = raw.contains("\\"type\\": \\"dark\\"");
        // Colors are parsed lazily on first access.
        Ok(Theme { name: path.into(), dark, colors: HashMap::new() })
    }

    pub fn color(&self, key: &str) -> Option<u32> {
        let value = self.colors.get(key);
        value.copied()
    }
}

fn main() {
    let theme = Theme::load("themes/kanagawa.json").expect("missing theme");
    println!("{} (dark: {})", theme.name, theme.dark);
}`,
  },
  {
    id: "go",
    label: "Go",
    lang: "go",
    filename: "theme.go",
    files: ["go.mod", "main.go", "theme.go", "theme_test.go"],
    preview: [9, 21],
    current: 19,
    cursor: { line: 19, text: "os.ReadFile(path)", at: "end" },
    selection: { line: 18, text: "Load" },
    error: { line: 16, text: "maxVariants", message: "const maxVariants is unused (U1000)" },
    added: [16],
    modified: [21],
    deletedAfter: [12],
    code: `package themes

import (
	"encoding/json"
	"fmt"
	"os"
)

// Theme describes a single color theme.
type Theme struct {
	Name   string            \`json:"name"\`
	Dark   bool              \`json:"dark"\`
	Colors map[string]string \`json:"colors"\`
}

const maxVariants = 8

func Load(path string) (*Theme, error) {
	data, err := os.ReadFile(path)
	if err != nil {
		return nil, fmt.Errorf("read %s: %w", path, err)
	}
	var t Theme
	if err := json.Unmarshal(data, &t); err != nil {
		return nil, err
	}
	return &t, nil
}`,
  },
  {
    id: "css",
    label: "CSS",
    lang: "css",
    filename: "preview.css",
    files: ["reset.css", "preview.css", "tokens.css", "layout.css"],
    preview: [6, 18],
    current: 15,
    cursor: { line: 15, text: "#cdd6f4;", at: "end" },
    selection: { line: 8, text: "grid-template-columns" },
    error: { line: 16, text: "translateY(-1px)", message: "Unknown property value." },
    added: [19, 20, 21],
    modified: [10],
    deletedAfter: [4],
    code: `:root {
  --radius: 6px;
  --font-mono: "JetBrains Mono", monospace;
}

.editor-preview {
  display: grid;
  grid-template-columns: 240px 1fr;
  background: var(--bg, #1e1e2e);
  border: 1px solid rgb(0 0 0 / 0.2);
  border-radius: var(--radius);
}

.editor-preview:hover > .tab.active {
  color: #cdd6f4;
  transform: translateY(-1px);
}

@media (max-width: 720px) {
  .editor-preview { grid-template-columns: 1fr; }
}`,
  },
  {
    id: "html",
    label: "HTML",
    lang: "html",
    filename: "index.html",
    files: ["index.html", "about.html", "styles.css", "app.js"],
    preview: [8, 20],
    current: 11,
    cursor: { line: 11, text: "app.ts</a>", at: "end" },
    selection: { line: 16, text: "data-lang" },
    error: { line: 17, text: "disabled", message: "Attribute disabled is redundant on a button that is never enabled." },
    added: [15],
    modified: [12],
    deletedAfter: [6],
    code: `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <title>Theme preview</title>
    <link rel="stylesheet" href="/styles.css" />
  </head>
  <body class="dark">
    <!-- Sidebar with the file tree -->
    <nav id="files" aria-label="Files">
      <a href="/src/app.ts" class="active">app.ts</a>
      <a href="/src/types.ts">types.ts</a>
    </nav>
    <main>
      <h1 class="title">app.ts</h1>
      <pre data-lang="ts"><code>const x = 42;</code></pre>
      <button type="button" disabled>Save</button>
    </main>
    <script src="/app.js" defer></script>
  </body>
</html>`,
  },
];

export function getSnippet(id: string): Snippet {
  const s = snippets.find((x) => x.id === id);
  if (!s) throw new Error(`Unknown snippet ${id}`);
  return s;
}
