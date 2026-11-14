import { defineFamily, type VariantInput } from "../define";
import { helix, jetbrains, neovim, sublime, vscode, zed } from "../ports";

interface P {
  bg: string;
  dark: string;
  fg: string;
  comment: string;
  dimmed: string;
  selection: string;
  red: string;
  orange: string;
  yellow: string;
  green: string;
  blue: string;
  purple: string;
}

function variant(slug: string, name: string, kind: "dark" | "light", p: P): VariantInput {
  return {
    slug,
    name,
    kind,
    ui: {
      bg: p.bg, fg: p.fg, sidebar: p.dark, panel: p.dark, muted: p.comment, border: p.dark, selection: p.selection,
      line: kind === "dark" ? `${p.fg}0d` : `${p.fg}0f`, cursor: p.fg, accent: p.yellow, red: p.red, green: p.green,
      yellow: p.yellow, blue: p.blue, magenta: p.purple, cyan: p.blue,
    },
    syntax: {
      comment: p.comment, keyword: p.red, string: p.yellow, number: p.purple, function: p.green, type: p.blue,
      variable: p.fg, constant: p.purple, operator: p.red, tag: p.red, attribute: p.blue, punctuation: p.dimmed,
    },
  };
}

const pricing = { model: "paid" as const, price: "€12.50", url: "https://monokai.pro" };

export default defineFamily({
  slug: "monokai-pro",
  name: "Monokai Pro",
  author: "Wimer Hazenberg",
  description: "Professional take on the original Monokai by its author, with six color filters and a matching icon set.",
  homepage: "https://monokai.pro",
  license: "Commercial",
  tags: ["commercial", "vibrant", "classic"],
  popularity: 88,
  pricing,
  featured: { since: "2026-11-01" },
  defaultVariant: "pro",
  variants: [
    variant("pro", "Pro", "dark", {
      bg: "#2d2a2e", dark: "#221f22", fg: "#fcfcfa", comment: "#727072", dimmed: "#939293", selection: "#5b595c",
      red: "#ff6188", orange: "#fc9867", yellow: "#ffd866", green: "#a9dc76", blue: "#78dce8", purple: "#ab9df2",
    }),
    variant("classic", "Classic", "dark", {
      bg: "#272822", dark: "#1d1e19", fg: "#fdfff1", comment: "#6e7066", dimmed: "#919288", selection: "#57584f",
      red: "#f92672", orange: "#fd971f", yellow: "#e6db74", green: "#a6e22e", blue: "#66d9ef", purple: "#ae81ff",
    }),
    variant("machine", "Machine", "dark", {
      bg: "#273136", dark: "#1d2528", fg: "#f2fffc", comment: "#6b7678", dimmed: "#8b9798", selection: "#545f62",
      red: "#ff6d7e", orange: "#ffb270", yellow: "#ffed72", green: "#a2e57b", blue: "#7cd5f1", purple: "#baa0f8",
    }),
    variant("octagon", "Octagon", "dark", {
      bg: "#282a3a", dark: "#1e1f2b", fg: "#eaf2f1", comment: "#696d77", dimmed: "#888d94", selection: "#535763",
      red: "#ff657a", orange: "#ff9b5e", yellow: "#ffd76d", green: "#bad761", blue: "#9cd1bb", purple: "#c39ac9",
    }),
    variant("ristretto", "Ristretto", "dark", {
      bg: "#2c2525", dark: "#211c1c", fg: "#fff1f3", comment: "#72696a", dimmed: "#948a8b", selection: "#5b5353",
      red: "#fd6883", orange: "#f38d70", yellow: "#f9cc6c", green: "#adda78", blue: "#85dacc", purple: "#a8a9eb",
    }),
    variant("spectrum", "Spectrum", "dark", {
      bg: "#222222", dark: "#191919", fg: "#f7f1ff", comment: "#69676c", dimmed: "#8b888f", selection: "#525053",
      red: "#fc618d", orange: "#fd9353", yellow: "#fce566", green: "#7bd88f", blue: "#5ad4e6", purple: "#948ae3",
    }),
    variant("light", "Light", "light", {
      bg: "#f8efe7", dark: "#ede5de", fg: "#2c232e", comment: "#a59c9c", dimmed: "#72696d", selection: "#d3cbc4",
      red: "#ce4770", orange: "#d4572b", yellow: "#b16803", green: "#218871", blue: "#2473b6", purple: "#6851a2",
    }),
  ],
  ports: [
    vscode("monokai.theme-monokai-pro-vscode", { official: true }),
    // JetBrains sells it through its own marketplace, in dollars; a $10/year subscription plugin also exists.
    jetbrains("Monokai Pro Theme", {
      official: true,
      pricing: { model: "paid", price: "$29", url: "https://plugins.jetbrains.com/plugin/28734-monokai-pro-lifetime/pricing" },
    }),
    sublime("Theme - Monokai Pro", { official: true }),
    zed("Monokai Pro", { pricing: { model: "free" } }),
    neovim("loctvl842/monokai-pro.nvim", "monokai-pro", {
      pro: "monokai-pro", classic: "monokai-pro-classic", machine: "monokai-pro-machine", octagon: "monokai-pro-octagon",
      ristretto: "monokai-pro-ristretto", spectrum: "monokai-pro-spectrum", light: "monokai-pro-light",
    }, { pricing: { model: "free" } }),
    helix({
      pro: "monokai_pro", machine: "monokai_pro_machine", octagon: "monokai_pro_octagon", ristretto: "monokai_pro_ristretto", spectrum: "monokai_pro_spectrum",
    }, { pricing: { model: "free" } }),
  ],
});
