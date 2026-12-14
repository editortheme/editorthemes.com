const root = document.querySelector<HTMLElement>("[data-detail]");
const STORE_EDITOR = "et:editor";
const STORE_LANG = "et:lang";

function store(key: string, value: string): void {
  try {
    localStorage.setItem(key, value);
  } catch {
    // Storage can be unavailable in private modes; preferences are a nicety.
  }
}

function load(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

if (root) {
  const panes = root.querySelector<HTMLElement>("[data-panes]");
  const editorTabs = [...root.querySelectorAll<HTMLButtonElement>("[data-editor-tab]")];
  const langTabs = [...root.querySelectorAll<HTMLButtonElement>("[data-lang-tab]")];
  const available = new Set(editorTabs.map((t) => t.dataset.editorTab ?? ""));
  let editor = root.dataset.initialEditor ?? "";

  function setText(selector: string, value: string): void {
    for (const el of root?.querySelectorAll<HTMLElement>(selector) ?? []) el.textContent = value;
  }

  let morePanes: Promise<void> | undefined;
  /** Pages ship the TypeScript sample only; the other languages come from one shared fragment. */
  function loadPanes(): Promise<void> {
    morePanes ??= fetch("/data/panes")
      .then((r) => (r.ok ? r.text() : ""))
      .then((html) => {
        const doc = new DOMParser().parseFromString(html, "text/html");
        for (const pane of doc.querySelectorAll<HTMLElement>("[data-panes] > [data-lang]")) {
          if (panes?.querySelector(`[data-lang="${pane.dataset.lang}"]`)) continue;
          pane.hidden = true;
          panes?.append(document.importNode(pane, true));
        }
      })
      .catch(() => undefined);
    return morePanes;
  }

  function setLang(lang: string): void {
    const pane = panes?.querySelector<HTMLElement>(`[data-lang="${lang}"]`);
    if (panes && !pane) {
      void loadPanes().then(() => {
        if (panes.querySelector(`[data-lang="${lang}"]`)) setLang(lang);
      });
      return;
    }
    if (!panes || !pane) return;
    for (const p of panes.querySelectorAll<HTMLElement>("[data-lang]")) p.hidden = p !== pane;
    for (const t of langTabs) t.setAttribute("aria-selected", String(t.dataset.langTab === lang));

    const d = pane.dataset;
    for (const playground of root?.querySelectorAll<HTMLAnchorElement>("[data-playground]") ?? []) {
      if (playground.dataset.playground === "vscode") continue;
      const url = new URL(playground.href);
      url.searchParams.set("lang", lang);
      playground.href = url.href;
    }
    setText("[data-fname]", d.filename ?? "");
    setText("[data-fname2]", d.filename2 ?? "");
    setText("[data-langname]", d.label ?? "");
    setText("[data-langname-lower]", (d.label ?? "").toLowerCase());
    setText("[data-ln]", d.paneLn ?? "");
    setText("[data-col]", d.paneCol ?? "");
    setText("[data-errmsg]", d.paneErrmsg ?? "");
    setText("[data-errline]", d.paneErrline ?? "");

    const tpl = pane.querySelector<HTMLTemplateElement>("template[data-tree-tpl]");
    if (tpl) {
      for (const tree of root?.querySelectorAll<HTMLElement>("[data-tree]") ?? []) {
        tree.replaceChildren(tpl.content.cloneNode(true));
      }
    }
    store(STORE_LANG, lang);
  }

  function setEditor(id: string, remember: boolean): void {
    if (!available.has(id)) return;
    editor = id;
    for (const t of editorTabs) t.setAttribute("aria-selected", String(t.dataset.editorTab === id));

    for (const m of root?.querySelectorAll<HTMLElement>("[data-mockup]") ?? []) {
      const on = m.dataset.mockup === id;
      m.hidden = !on;
      if (on && panes) m.querySelector("[data-code-slot]")?.append(panes);
    }

    // Editor-specific pricing and actions.
    for (const el of root?.querySelectorAll<HTMLElement>("[data-for-editor]") ?? []) {
      el.hidden = !(el.dataset.forEditor ?? "").split(" ").includes(id);
    }

    let installName = "";
    for (const panel of root?.querySelectorAll<HTMLElement>("[data-install]") ?? []) {
      panel.hidden = panel.dataset.install !== id;
      if (!panel.hidden) installName ||= panel.querySelector("h3")?.firstChild?.textContent?.trim() ?? "";
    }
    setText("[data-install-for]", installName);
    setText("[data-editor-name]", installName);

    // Similar themes for this editor, in rank order; the cross-editor list skips those.
    const shown = new Set<string>();
    for (const card of root?.querySelectorAll<HTMLElement>('[data-related="editor"] [data-card]') ?? []) {
      const rank = (card.dataset.ranks ?? "")
        .split(" ")
        .find((r) => r.startsWith(`${id}:`))
        ?.split(":")[1];
      card.hidden = rank === undefined;
      card.style.order = rank ?? "99";
      if (rank !== undefined) shown.add(card.dataset.family ?? "");
    }
    let across = 0;
    for (const card of root?.querySelectorAll<HTMLElement>('[data-related="across"] [data-card]') ?? []) {
      const show = !shown.has(card.dataset.family ?? "") && across < 4;
      card.hidden = !show;
      if (show) across++;
    }

    // Carry the editor choice to links that lead to other theme pages.
    // Use canonical editor-specific URLs instead of query params
    for (const a of root?.querySelectorAll<HTMLAnchorElement>("[data-card-link], [data-variant-link]") ?? []) {
      const url = new URL(a.href);
      // Convert /themes/family or /themes/family/variant to /editors/editor/family or /editors/editor/family/variant
      const pathMatch = url.pathname.match(/^\/themes\/([^\/]+)(?:\/([^\/]+))?$/);
      if (pathMatch) {
        const [, family, variant] = pathMatch;
        if (variant) {
          a.href = `/editors/${id}/${family}/${variant}`;
        } else {
          a.href = `/editors/${id}/${family}`;
        }
      }
    }

    // Update URL to use canonical editor-specific URL or query param
    const canonicalUrl = root?.dataset.canonicalUrl;
    if (!canonicalUrl) {
      // Not on an editor-specific page, use query param
      const url = new URL(location.href);
      url.searchParams.set("editor", id);
      history.replaceState(null, "", url.pathname + url.search);
    }
    if (remember) store(STORE_EDITOR, id);
  }

  for (const t of langTabs) t.addEventListener("pointerenter", () => void loadPanes(), { once: true });

  root.addEventListener("click", (e) => {
    const target = e.target;
    if (!(target instanceof Element)) return;
    const editorTab = target.closest<HTMLButtonElement>("[data-editor-tab]");
    if (editorTab?.dataset.editorTab) setEditor(editorTab.dataset.editorTab, true);
    const langTab = target.closest<HTMLButtonElement>("[data-lang-tab]");
    if (langTab?.dataset.langTab) setLang(langTab.dataset.langTab);
  });

  // Arrow keys move between tabs within a tab list.
  root.addEventListener("keydown", (e) => {
    const target = e.target;
    if (!(target instanceof HTMLButtonElement) || target.getAttribute("role") !== "tab") return;
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    const list = [...(target.parentElement?.querySelectorAll<HTMLButtonElement>("[role=tab]") ?? [])];
    const i = list.indexOf(target);
    const next = list[(i + (e.key === "ArrowRight" ? 1 : list.length - 1)) % list.length];
    next?.focus();
    next?.click();
  });

  const fromUrl = new URLSearchParams(location.search).get("editor");
  const preferred = fromUrl && available.has(fromUrl) ? fromUrl : load(STORE_EDITOR);
  if (preferred && available.has(preferred) && preferred !== editor) setEditor(preferred, false);
  else if (fromUrl) setEditor(editor, false);

  const lang = load(STORE_LANG);
  if (lang && lang !== "ts") setLang(lang);
}
export {};
