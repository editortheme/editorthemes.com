import { defineFamily, type VariantInput } from "../define";
import { helix, neovim, vscodeSearch } from "../ports";

interface P {
  bg0: string;
  bg1: string;
  bg3: string;
  sel0: string;
  fg1: string;
  fg2: string;
  comment: string;
  red: string;
  green: string;
  yellow: string;
  blue: string;
  magenta: string;
  cyan: string;
  orange: string;
  pink: string;
}

function variant(slug: string, name: string, kind: "dark" | "light", p: P): VariantInput {
  return {
    slug,
    name,
    kind,
    ui: {
      bg: p.bg1, fg: p.fg1, sidebar: p.bg0, panel: p.bg0, border: p.bg0, selection: p.sel0, line: p.bg3,
      accent: p.blue, red: p.red, green: p.green, yellow: p.yellow, blue: p.blue, magenta: p.magenta, cyan: p.cyan,
    },
    syntax: {
      comment: p.comment, keyword: p.magenta, string: p.green, number: p.orange, function: p.blue, type: p.yellow,
      variable: p.fg1, constant: p.orange, operator: p.fg2, tag: p.red, attribute: p.yellow, punctuation: p.fg2,
    },
  };
}

export default defineFamily({
  slug: "nightfox",
  name: "Nightfox",
  author: "EdenEast",
  description: "A family of seven Neovim themes, from the blue Nightfox to the black Carbonfox and the warm light Dayfox.",
  repo: "https://github.com/EdenEast/nightfox.nvim",
  license: "MIT",
  tags: ["neovim", "family"],
  popularity: 72,
  variants: [
    variant("nightfox", "Nightfox", "dark", {
      bg0: "#131a24", bg1: "#192330", bg3: "#29394f", sel0: "#2b3b51", fg1: "#cdcecf", fg2: "#aeafb0", comment: "#738091",
      red: "#c94f6d", green: "#81b29a", yellow: "#dbc074", blue: "#719cd6", magenta: "#9d79d6", cyan: "#63cdcf", orange: "#f4a261", pink: "#d67ad2",
    }),
    variant("duskfox", "Duskfox", "dark", {
      bg0: "#191726", bg1: "#232136", bg3: "#373354", sel0: "#433c59", fg1: "#e0def4", fg2: "#cdcbe0", comment: "#817c9c",
      red: "#eb6f92", green: "#a3be8c", yellow: "#f6c177", blue: "#569fba", magenta: "#c4a7e7", cyan: "#9ccfd8", orange: "#ea9a97", pink: "#eb98c3",
    }),
    variant("nordfox", "Nordfox", "dark", {
      bg0: "#232831", bg1: "#2e3440", bg3: "#3e4a5b", sel0: "#3e4a5b", fg1: "#cdcecf", fg2: "#abb1bb", comment: "#60728a",
      red: "#bf616a", green: "#a3be8c", yellow: "#ebcb8b", blue: "#81a1c1", magenta: "#b48ead", cyan: "#88c0d0", orange: "#c9826b", pink: "#bf88bc",
    }),
    variant("terafox", "Terafox", "dark", {
      bg0: "#0f1c1e", bg1: "#152528", bg3: "#254147", sel0: "#293e40", fg1: "#e6eaea", fg2: "#cbd9d8", comment: "#6d7f8b",
      red: "#e85c51", green: "#7aa4a1", yellow: "#fda47f", blue: "#5a93aa", magenta: "#ad5c7c", cyan: "#a1cdd8", orange: "#ff8349", pink: "#cb7985",
    }),
    variant("carbonfox", "Carbonfox", "dark", {
      bg0: "#0c0c0c", bg1: "#161616", bg3: "#2a2a2a", sel0: "#2a2a2a", fg1: "#f2f4f8", fg2: "#b6b8bb", comment: "#6e6f70",
      red: "#ee5396", green: "#25be6a", yellow: "#08bdba", blue: "#78a9ff", magenta: "#be95ff", cyan: "#33b1ff", orange: "#3ddbd9", pink: "#ff7eb6",
    }),
    variant("dayfox", "Dayfox", "light", {
      bg0: "#e4dcd4", bg1: "#f6f2ee", bg3: "#e4dcd4", sel0: "#e7d2be", fg1: "#3d2b5a", fg2: "#643f61", comment: "#837a72",
      red: "#a5222f", green: "#396847", yellow: "#ac5402", blue: "#2848a9", magenta: "#6e33ce", cyan: "#287980", orange: "#955f61", pink: "#a440b5",
    }),
    variant("dawnfox", "Dawnfox", "light", {
      bg0: "#ebe5df", bg1: "#faf4ed", bg3: "#ebdfe4", sel0: "#d0d8d8", fg1: "#575279", fg2: "#625c87", comment: "#9893a5",
      red: "#b4637a", green: "#618774", yellow: "#ea9d34", blue: "#286983", magenta: "#907aa9", cyan: "#56949f", orange: "#d7827e", pink: "#d685af",
    }),
  ],
  ports: [
    neovim("EdenEast/nightfox.nvim", "nightfox", {
      nightfox: "nightfox", duskfox: "duskfox", nordfox: "nordfox", terafox: "terafox", carbonfox: "carbonfox", dayfox: "dayfox", dawnfox: "dawnfox",
    }, { official: true }),
    helix({ nightfox: "nightfox", carbonfox: "carbonfox" }),
    vscodeSearch("Nightfox"),
  ],
});
