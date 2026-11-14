import { defineFamily, type VariantInput } from "../define";
import { helix, jetbrains, neovim, sublime, vscode, zed } from "../ports";

const dark = {
  keyword: "#c792ea", string: "#c3e88d", number: "#f78c6c", function: "#82aaff", type: "#ffcb6b", constant: "#f78c6c",
  operator: "#89ddff", tag: "#f07178", attribute: "#c792ea", punctuation: "#89ddff",
};

function darkVariant(slug: string, name: string, bg: string, sidebar: string, fg: string, comment: string, selection: string, line: string): VariantInput {
  return {
    slug,
    name,
    kind: "dark",
    ui: {
      bg, fg, sidebar, panel: sidebar, muted: comment, border: sidebar, selection, line, cursor: "#ffcc00", accent: "#80cbc4",
      red: "#f07178", green: "#c3e88d", yellow: "#ffcb6b", blue: "#82aaff", magenta: "#c792ea", cyan: "#89ddff",
    },
    syntax: { ...dark, comment, variable: fg },
  };
}

export default defineFamily({
  slug: "material",
  name: "Material Theme",
  author: "Mattia Astorino, Elior Boukhobza",
  description: "Material Design inspired themes in six variants, best known for the JetBrains plugin with its premium UI features.",
  homepage: "https://www.material-theme.com",
  license: "Mixed",
  tags: ["material", "classic"],
  popularity: 87,
  pricing: { model: "freemium", note: "Color schemes are free. The JetBrains plugin adds paid premium UI features.", url: "https://www.material-theme.com" },
  defaultVariant: "ocean",
  variants: [
    darkVariant("default", "Default", "#263238", "#1e272c", "#eeffff", "#546e7a", "#2c3e46", "#00000050"),
    darkVariant("darker", "Darker", "#212121", "#1a1a1a", "#eeffff", "#545454", "#404040", "#00000050"),
    darkVariant("ocean", "Ocean", "#0f111a", "#090b10", "#8f93a2", "#464b5d", "#1f2233", "#00000050"),
    darkVariant("deep-ocean", "Deep Ocean", "#090b10", "#06070b", "#8f93a2", "#464b5d", "#1a1c25", "#00000050"),
    darkVariant("palenight", "Palenight", "#292d3e", "#202331", "#a6accd", "#676e95", "#444267", "#00000050"),
    {
      slug: "lighter",
      name: "Lighter",
      kind: "light",
      ui: {
        bg: "#fafafa", fg: "#546e7a", sidebar: "#f4f4f4", panel: "#f4f4f4", muted: "#b0bec5", border: "#e7e7e8",
        selection: "#80cbc440", line: "#ccd7da50", cursor: "#272727", accent: "#00bcd4", red: "#e53935", green: "#91b859",
        yellow: "#f6a434", blue: "#6182b8", magenta: "#7c4dff", cyan: "#39adb5",
      },
      syntax: {
        comment: "#90a4ae", keyword: "#7c4dff", string: "#91b859", number: "#f76d47", function: "#6182b8", type: "#e2931d",
        variable: "#546e7a", constant: "#f76d47", operator: "#39adb5", tag: "#e53935", attribute: "#7c4dff", punctuation: "#39adb5",
      },
    },
  ],
  ports: [
    vscode("Equinusocio.vsc-material-theme", { pricing: { model: "free" } }),
    jetbrains("Material Theme UI", {
      official: true,
      url: "https://plugins.jetbrains.com/plugin/8006-material-theme-ui",
      pricing: { model: "freemium", note: "Free, premium UI features from $15/year", url: "https://plugins.jetbrains.com/plugin/8006-material-theme-ui/pricing" },
    }),
    sublime("Material Theme", { pricing: { model: "free" } }),
    zed("Material Theme", { pricing: { model: "free" } }),
    neovim("marko-cerovac/material.nvim", "material", undefined, { pricing: { model: "free" } }),
    helix({ ocean: "material_oceanic", "deep-ocean": "material_deep_ocean", darker: "material_darker", palenight: "material_palenight" }, { pricing: { model: "free" } }),
  ],
});
