import { getEditor } from "../data/editors";
import type { Family, Port, Pricing, Variant } from "./types";

export interface InstallInfo {
  editorName: string;
  source: string;
  url?: string;
  linkLabel?: string;
  text: string;
  code?: string;
  pricing: Pricing;
  official: boolean;
  /** False when this editor's port does not include the selected variant. */
  hasVariant: boolean;
}

const q = encodeURIComponent;

function isRepo(id: string | undefined): id is string {
  return !!id && id.includes("/");
}

function quote(name: string): string {
  return `“${name}”`;
}

export function installInfo(family: Family, variant: Variant, port: Port): InstallInfo {
  const editor = getEditor(port.editor);
  const pricing = port.pricing ?? family.pricing;
  const named = port.variantNames?.[variant.slug];
  const hasVariant = !port.variantNames || named !== undefined;
  const activate = named ?? port.activate;
  const search = port.searchName ?? family.name;
  const base = { editorName: editor.name, pricing, official: port.official ?? false, hasVariant };
  const githubUrl = isRepo(port.id) ? `https://github.com/${port.id}` : undefined;

  switch (port.editor) {
    case "vscode": {
      if (port.kind === "builtin") {
        return { ...base, source: "Built in", text: `Ships with VS Code. Run Preferences: Color Theme and pick ${quote(activate ?? variant.name)}.` };
      }
      if (port.id) {
        return {
          ...base,
          source: "VS Code Marketplace",
          url: port.url ?? `https://marketplace.visualstudio.com/items?itemName=${port.id}`,
          linkLabel: "Marketplace",
          text: `Install the extension, then run Preferences: Color Theme${activate ? ` and pick ${quote(activate)}` : ""}.`,
          code: `code --install-extension ${port.id}`,
        };
      }
      return {
        ...base,
        source: "VS Code Marketplace",
        url: port.url ?? `https://marketplace.visualstudio.com/search?term=${q(search)}&target=VSCode`,
        linkLabel: pricing.model === "paid" ? "Buy" : "Search Marketplace",
        text:
          pricing.model === "paid"
            ? "Download the VS Code version after purchase and install the .vsix file."
            : `Search the Extensions view for ${quote(search)}.`,
      };
    }
    case "jetbrains": {
      if (port.kind === "builtin") {
        return { ...base, source: "Built in", text: `Ships with every JetBrains IDE. Pick ${quote(activate ?? variant.name)} under Settings → Appearance & Behavior → Appearance.` };
      }
      return {
        ...base,
        source: "JetBrains Marketplace",
        url: port.url ?? `https://plugins.jetbrains.com/search?search=${q(search)}`,
        linkLabel: "Plugin page",
        text: `Open Settings → Plugins → Marketplace, search for ${quote(search)} and install it. Then choose it under Appearance & Behavior → Appearance.`,
      };
    }
    case "zed": {
      const code = activate ? `"theme": "${activate}"` : undefined;
      if (port.kind === "builtin") {
        return { ...base, source: "Built in", text: "Ships with Zed. Pick it with theme selector: toggle, or set it in settings.json.", code };
      }
      return {
        ...base,
        source: "Zed extensions",
        url: port.url ?? `https://zed.dev/extensions?query=${q(search)}`,
        linkLabel: "Extension",
        text: `Run zed: extensions, search for ${quote(search)} and install it. Then pick it with theme selector: toggle.`,
        code,
      };
    }
    case "neovim": {
      if (!isRepo(port.id)) {
        return { ...base, source: "Download", url: port.url, linkLabel: "Get it", text: `Download the Neovim files after purchase, add them to your runtimepath and run :colorscheme ${activate ?? ""}.` };
      }
      return {
        ...base,
        source: "GitHub",
        url: port.url ?? githubUrl,
        linkLabel: port.id,
        text: "Add it with lazy.nvim, or any other plugin manager.",
        code: `{\n  "${port.id}",\n  priority = 1000,\n  config = function()\n    vim.cmd.colorscheme("${activate ?? ""}")\n  end,\n}`,
      };
    }
    case "vim": {
      if (!isRepo(port.id)) {
        return { ...base, source: "Download", url: port.url, linkLabel: "Get it", text: `Download the Vim files after purchase, copy them to ~/.vim and run :colorscheme ${activate ?? ""}.` };
      }
      return {
        ...base,
        source: "GitHub",
        url: port.url ?? githubUrl,
        linkLabel: port.id,
        text: "Add it with vim-plug, or any other plugin manager.",
        code: `Plug '${port.id}'\n\nset termguicolors\nset background=${variant.kind}\ncolorscheme ${activate ?? ""}`,
      };
    }
    case "sublime": {
      if (port.kind === "builtin") {
        return { ...base, source: "Built in", text: `Ships with Sublime Text. Run UI: Select Color Scheme and pick ${quote(activate ?? variant.name)}.` };
      }
      return {
        ...base,
        source: "Package Control",
        url: port.url ?? `https://packagecontrol.io/search/${q(search)}`,
        linkLabel: "Package",
        text: `Run Package Control: Install Package and pick ${quote(search)}. Then run UI: Select Color Scheme.`,
      };
    }
    case "helix": {
      const available = Object.values(port.variantNames ?? {});
      return {
        ...base,
        source: "Built in",
        url: "https://docs.helix-editor.com/themes.html",
        linkLabel: "Helix themes",
        text: hasVariant
          ? "Ships with Helix. Set it in ~/.config/helix/config.toml, or try it with :theme."
          : `Helix ships ${available.join(", ")}, but not this variant.`,
        code: hasVariant ? `theme = "${activate ?? ""}"` : undefined,
      };
    }
    case "emacs": {
      const code = `(load-theme '${activate ?? ""} t)`;
      if (port.kind === "builtin") {
        return { ...base, source: "Built in", text: "Ships with Emacs 28 and later. Add this to your init file.", code };
      }
      return {
        ...base,
        source: "GitHub",
        url: port.url ?? githubUrl,
        linkLabel: port.id,
        text: "Install the package from MELPA or the repository, then load it from your init file.",
        code,
      };
    }
    case "xcode": {
      if (port.kind === "builtin") {
        return { ...base, source: "Built in", text: `Ships with Xcode. Pick ${quote(variant.name)} under Settings → Themes.` };
      }
      return {
        ...base,
        source: isRepo(port.id) ? "GitHub" : "Download",
        url: port.url ?? githubUrl,
        linkLabel: isRepo(port.id) ? port.id : "Get it",
        text: "Copy the .xccolortheme file to ~/Library/Developer/Xcode/UserData/FontAndColorThemes, restart Xcode and pick it under Settings → Themes.",
      };
    }
    case "visualstudio": {
      return {
        ...base,
        source: "GitHub",
        url: port.url ?? githubUrl,
        linkLabel: port.id,
        text: "Install the extension from the repository or the Visual Studio Marketplace, then pick it under Tools → Theme.",
      };
    }
  }
}

function webUrl(value?: string): URL | undefined {
  const url = value ? URL.parse(value) : null;
  if (url?.protocol === "https:" || url?.protocol === "http:") return url;
}

export function themeWebsite(family: Family, variant: Variant): URL | undefined {
  const pricingUrl = family.pricing.model === "free" ? undefined : family.pricing.url;
  const projectUrl = webUrl(family.homepage) ?? webUrl(family.repo) ?? webUrl(pricingUrl);
  if (projectUrl) return projectUrl;

  const ports = [...family.ports].sort((a, b) => Number(!!b.official) - Number(!!a.official));
  for (const port of ports) {
    const url = webUrl(port.url);
    if (url) return url;
  }
  for (const port of ports) {
    const url = webUrl(installInfo(family, variant, port).url);
    if (url) return url;
  }
}

export function priceLabel(p: Pricing): string {
  if (p.model === "free") return "Free";
  if (p.model === "paid") return p.price === "Paid" ? "Paid" : `Paid, ${p.price}`;
  return "Freemium";
}
