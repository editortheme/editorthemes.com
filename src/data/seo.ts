/**
 * Per-family title, description and intro copy for pages we want to rank.
 * Every other family keeps the generic template in src/lib/meta.ts.
 *
 * Titles are the document title before the layout adds " · editorthemes"
 * (about 60 characters). Descriptions are the meta description (about 155).
 * Editor and variant counts in a description must match the family data;
 * `validateFamilySeo` checks that.
 */
export interface SeoInline {
  text: string;
  href?: string;
}

export interface FamilySeoOverride {
  title: string;
  description: string;
  /** Phrases the title must keep, so the query we wrote it for cannot drift. */
  titleIncludes: string[];
  /** Two sentences on what the theme is. Editor, variant and install lines are added from the data. */
  intro: SeoInline[][];
  whatQuestion: string;
  editorsQuestion: string;
  lightQuestion: string;
  installQuestion: string;
  /** Anchor text used when other pages link here. */
  linkLabel: string;
}

export const familySeoOverrides: Record<string, FamilySeoOverride> = {
  dracula: {
    title: "Dracula Theme for VS Code, JetBrains, Neovim & more",
    description:
      "Dracula by Zeno Rocha: 2 variants, dark and light (Alucard), for 10 editors including VS Code, JetBrains and Neovim. Preview the palette and install.",
    titleIncludes: ["Dracula Theme"],
    intro: [
      [
        {
          text: "Dracula is a dark color theme by Zeno Rocha, with vivid pink, purple and green accents. Alucard is the light variant.",
        },
      ],
    ],
    whatQuestion: "What is the Dracula theme?",
    editorsQuestion: "Which editors support the Dracula theme?",
    lightQuestion: "Does the Dracula theme have a light variant?",
    installQuestion: "How do I install the Dracula theme?",
    linkLabel: "Dracula theme",
  },
  "atom-one": {
    title: "One Dark Theme (Atom One) for VS Code & JetBrains",
    description:
      "One Dark, also called Atom One, by Mahmoud Ali: 2 variants (dark and light) for 2 editors, VS Code and JetBrains. Preview and install.",
    titleIncludes: ["One Dark", "Atom One"],
    intro: [
      [
        {
          text: "Atom One Dark is the One Dark theme from the Atom editor, ported by Mahmoud Ali. The same palette is also listed as ",
        },
        { text: "One Dark and One Light", href: "/themes/one" },
        { text: ", with ports for more editors." },
      ],
    ],
    whatQuestion: "What is the One Dark theme?",
    editorsQuestion: "Which editors support the One Dark (Atom One) theme?",
    lightQuestion: "Does the One Dark theme have a light variant?",
    installQuestion: "How do I install the One Dark theme?",
    linkLabel: "One Dark (Atom One) theme",
  },
  darcula: {
    title: "Darcula Theme for VS Code, JetBrains & Helix",
    description:
      "Darcula, the classic JetBrains dark IDE theme: 2 variants for 3 editors, VS Code, JetBrains and Helix. Preview the palette and install.",
    titleIncludes: ["Darcula Theme"],
    intro: [
      [
        {
          text: "Darcula is the dark theme that ships with IntelliJ IDEA and the other JetBrains IDEs. This page includes the rokoroku port for VS Code, a JetBrains color scheme and the Helix built-in.",
        },
      ],
    ],
    whatQuestion: "What is the Darcula theme?",
    editorsQuestion: "Which editors support the Darcula theme?",
    lightQuestion: "Does the Darcula theme have a light variant?",
    installQuestion: "How do I install the Darcula theme?",
    linkLabel: "Darcula theme",
  },
  monokai: {
    title: "Monokai Theme for VS Code, JetBrains, Neovim & more",
    description:
      "Monokai, the classic dark syntax theme: 2 variants for 4 editors, including VS Code, JetBrains, Neovim and Helix. Preview and install.",
    titleIncludes: ["Monokai Theme"],
    intro: [
      [
        { text: "Monokai is the classic dark syntax theme created by Wimer Hazenberg. " },
        { text: "Monokai Pro", href: "/themes/monokai-pro" },
        { text: " is a separate paid theme by the same author, with six color filters." },
      ],
    ],
    whatQuestion: "What is the Monokai theme?",
    editorsQuestion: "Which editors support the Monokai theme?",
    lightQuestion: "Does the Monokai theme have a light variant?",
    installQuestion: "How do I install the Monokai theme?",
    linkLabel: "Monokai theme",
  },
};

/** Labels for families that are linked, but keep the generic title template. */
export const themeLinkLabels: Record<string, string> = {
  one: "One Dark and One Light theme",
  "dark-rock": "Dark Rock theme",
};

/**
 * Family pages that cross-link. Dark Rock is included because "dark rock theme"
 * already ranks and earns clicks, so the other pages should point at it and it
 * should point back.
 */
export const relatedThemeSlugs: string[] = ["dracula", "darcula", "atom-one", "one", "monokai", "dark-rock"];

/** Text links on the homepage and editor directories. Points at the family URLs above. */
export const popularThemeSlugs: string[] = ["dracula", "atom-one", "darcula", "monokai", "dark-rock"];
