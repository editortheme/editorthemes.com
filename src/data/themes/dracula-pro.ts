import { defineFamily, type VariantInput } from "../define";
import { jetbrains, neovim, sublime, vim, vscodeSearch, xcode, zed } from "../ports";

const accents = {
  cyan: "#80ffea", green: "#8aff80", orange: "#ffca80", pink: "#ff80bf", purple: "#9580ff", red: "#ff9580", yellow: "#ffff80",
};

function variant(slug: string, name: string, bg: string, sidebar: string, comment: string, selection: string): VariantInput {
  const a = accents;
  return {
    slug,
    name,
    kind: "dark",
    ui: {
      bg, fg: "#f8f8f2", sidebar, panel: sidebar, muted: comment, border: sidebar, selection, line: `${selection}99`,
      cursor: "#f8f8f2", accent: a.purple, red: a.red, green: a.green, yellow: a.yellow, blue: a.purple, magenta: a.pink, cyan: a.cyan,
    },
    syntax: {
      comment, keyword: a.pink, string: a.yellow, number: a.purple, function: a.green, type: a.cyan, variable: "#f8f8f2",
      constant: a.purple, operator: a.pink, tag: a.pink, attribute: a.green, punctuation: "#f8f8f2",
    },
  };
}

const pricing = { model: "paid" as const, price: "$99", url: "https://draculatheme.com/pro" };

export default defineFamily({
  slug: "dracula-pro",
  name: "Dracula Pro",
  author: "Zeno Rocha",
  description: "Paid follow-up to Dracula with softer accents, six dark variants, a light variant and a companion book on productivity.",
  homepage: "https://draculatheme.com/pro",
  license: "Commercial",
  tags: ["commercial", "vibrant"],
  popularity: 70,
  pricing,
  defaultVariant: "pro",
  variants: [
    variant("pro", "Pro", "#22212c", "#17161d", "#7970a9", "#454158"),
    variant("blade", "Blade", "#212c2a", "#161d1c", "#70a99f", "#415854"),
    variant("buffy", "Buffy", "#2a212c", "#1c161d", "#9f70a9", "#544158"),
    variant("lincoln", "Lincoln", "#2c2a21", "#1d1c16", "#a99f70", "#585441"),
    variant("morbius", "Morbius", "#2c2122", "#1d1617", "#a97079", "#584145"),
    variant("van-helsing", "Van Helsing", "#0b0d0f", "#070809", "#708ca9", "#414d58"),
    {
      slug: "alucard",
      name: "Alucard",
      kind: "light",
      ui: {
        bg: "#f5f5f5", fg: "#1f1f1f", sidebar: "#e9e9e9", panel: "#e0e0e0", muted: "#635d97", border: "#dddddd",
        selection: "#cfcfde", line: "#ececec", cursor: "#1f1f1f", accent: "#644ac9", red: "#cb3a2a", green: "#14710a",
        yellow: "#846e15", blue: "#644ac9", magenta: "#a3144d", cyan: "#036a96",
      },
      syntax: {
        comment: "#635d97", keyword: "#a3144d", string: "#846e15", number: "#644ac9", function: "#14710a", type: "#036a96",
        variable: "#1f1f1f", constant: "#644ac9", operator: "#a3144d", tag: "#a3144d", attribute: "#14710a", punctuation: "#1f1f1f",
      },
    },
  ],
  ports: [
    vscodeSearch("Dracula Pro", { url: "https://draculatheme.com/pro", official: true }),
    jetbrains("Dracula Pro", { url: "https://draculatheme.com/pro", official: true }),
    zed("Dracula Pro", { url: "https://draculatheme.com/pro", official: true }),
    neovim("dracula-pro", "dracula_pro", undefined, { url: "https://draculatheme.com/pro", official: true }),
    vim("dracula-pro", "dracula_pro", undefined, { url: "https://draculatheme.com/pro", official: true }),
    sublime("Dracula Pro", { url: "https://draculatheme.com/pro", official: true }),
    xcode("dracula-pro", { url: "https://draculatheme.com/pro", official: true }),
  ],
});
