/**
 * Browse pages: filters, search and sorting over the full theme index. The page ships the
 * first cards as HTML; the index (/data/themes.json) is fetched on the first interaction,
 * or right away when the URL already carries filters, and further cards are built from it.
 */
import type { BrowseData, BrowseFamily } from "../lib/browse";
import { packedVars } from "../lib/vars";
import { selectVariant } from "./cards";

type Key = "kind" | "price" | "tone";

interface State {
  q: string;
  kind: string;
  price: string;
  tone: Set<string>;
  sort: string;
}

function isBrowseData(v: unknown): v is BrowseData {
  return typeof v === "object" && v !== null && "families" in v && Array.isArray(v.families) && "editors" in v && Array.isArray(v.editors);
}

let request: Promise<BrowseData | null> | undefined;
function loadData(): Promise<BrowseData | null> {
  request ??= fetch("/data/themes.json")
    .then((r) => (r.ok ? r.json() : null))
    .then((json: unknown) => (isBrowseData(json) ? json : null))
    .catch(() => null);
  return request;
}

const root = document.querySelector<HTMLElement>("[data-browse]");

if (root) {
  const PAGE = Number(root.dataset.page ?? "48");
  const editor = root.dataset.editor ?? "";
  const grid = root.querySelector<HTMLElement>("[data-grid]");
  const tpl = root.querySelector<HTMLTemplateElement>("template[data-card-tpl]");
  const featuredSection = root.querySelector<HTMLElement>("[data-featured-section]");
  const count = root.querySelector<HTMLElement>("[data-count]");
  const empty = root.querySelector<HTMLElement>("[data-empty]");
  const more = root.querySelector<HTMLElement>("[data-more]");
  const sidebarReset = root.querySelector<HTMLElement>(".filters > [data-reset]");
  const panel = root.querySelector<HTMLElement>("[data-filters]");
  const backdrop = root.querySelector<HTMLElement>(".filters-backdrop");
  const toggle = root.querySelector<HTMLButtonElement>("[data-filters-toggle]");
  const badge = root.querySelector<HTMLElement>("[data-filter-badge]");
  const shortCount = root.querySelector<HTMLElement>("[data-count-short]");
  const sortSelect = root.querySelector<HTMLSelectElement>("[data-sort]");
  const form = document.querySelector<HTMLFormElement>("[data-search-form]");
  const input = document.querySelector<HTMLInputElement>("#q");
  const sideInput = root.querySelector<HTMLInputElement>("[data-side-search]");
  const searchInputs = [input, sideInput].filter((i): i is HTMLInputElement => i !== null);

  const params = new URLSearchParams(location.search);
  const state: State = {
    q: params.get("q") ?? "",
    kind: params.get("kind") ?? "",
    price: params.get("price") ?? "",
    tone: new Set((params.get("tone") ?? "").split(",").filter(Boolean)),
    sort: params.get("sort") ?? "popular",
  };
  for (const i of searchInputs) i.value = state.q;
  if (sortSelect) sortSelect.value = state.sort;

  let data: BrowseData | null = null;
  let results: BrowseFamily[] = [];
  let shown = PAGE;
  /** Variants picked with a swatch, by family slug, so re-rendering keeps them. */
  const picked = new Map<string, string>();
  const haystacks = new WeakMap<BrowseFamily, string>();

  const lookMatches = (kind: string, tone: string): boolean =>
    (!state.kind || kind === state.kind) && (state.tone.size === 0 || state.tone.has(tone));
  const filtersActive = (): boolean => state.q !== "" || state.kind !== "" || state.price !== "" || state.tone.size > 0;
  const lookFiltering = (): boolean => state.kind !== "" || state.tone.size > 0;

  function haystack(f: BrowseFamily): string {
    let h = haystacks.get(f);
    if (h === undefined) {
      h = [f.n, f.a, f.t ?? "", ...f.v.map((v) => v[1])].join(" ").toLowerCase();
      haystacks.set(f, h);
    }
    return h;
  }

  function priceOf(f: BrowseFamily): string {
    return (editor && f.pe?.[editor]) || f.p;
  }

  function matches(f: BrowseFamily, editorIndex: number): boolean {
    if (editorIndex >= 0 && !f.e.includes(editorIndex)) return false;
    if (state.price) {
      const p = priceOf(f);
      if (p !== "freemium" && p !== state.price) return false;
    }
    if (!f.v.some((v) => lookMatches(v[2], v[3]))) return false;
    if (state.q) {
      const hay = haystack(f);
      return state.q
        .toLowerCase()
        .split(/\s+/)
        .filter(Boolean)
        .every((w) => hay.includes(w));
    }
    return true;
  }

  /** The variant to show: the picked one if it fits the look filters, else the first that does. */
  function variantIndex(f: BrowseFamily): number {
    const fits = (i: number) => {
      const v = f.v[i];
      return v !== undefined && lookMatches(v[2], v[3]);
    };
    const pick = f.v.findIndex((v) => v[0] === picked.get(f.s));
    if (pick >= 0 && fits(pick)) return pick;
    if (!lookFiltering()) return f.d;
    const first = f.v.findIndex((_, i) => fits(i));
    return first >= 0 ? first : f.d;
  }

  const query = editor ? `?editor=${editor}` : "";
  const href = (f: BrowseFamily, i: number): string => {
    const v = f.v[i];
    return (i === f.d || !v ? `/themes/${f.s}` : `/themes/${f.s}/${v[0]}`) + query;
  };

  function tag(text: string, cls: string): HTMLElement {
    const el = document.createElement("span");
    el.className = `tag ${cls}`;
    el.textContent = text;
    return el;
  }

  function editorLabel(d: BrowseData, f: BrowseFamily): HTMLElement {
    const list = f.e.map((i) => d.editors[i]).filter((e): e is BrowseData["editors"][number] => e !== undefined);
    const ordered = [...list.filter((e) => e.id === editor), ...list.filter((e) => e.id !== editor)];
    const short = ordered.slice(0, 3).map((e) => e.short);
    const el = document.createElement("span");
    el.className = "card-editors";
    el.title = ordered.map((e) => e.name).join(", ");
    el.textContent = short.join(" · ") + (ordered.length > 3 ? ` +${ordered.length - 3}` : "");
    return el;
  }

  function buildCard(d: BrowseData, f: BrowseFamily): HTMLElement | null {
    const card = tpl?.content.firstElementChild?.cloneNode(true);
    if (!(card instanceof HTMLElement)) return null;
    const current = variantIndex(f);
    card.dataset.family = f.s;
    delete card.dataset.picked;
    const vars = packedVars(f.v[current]?.[4] ?? "");
    const preview = card.querySelector<HTMLElement>("[data-preview]");
    if (preview && vars) preview.setAttribute("style", vars);

    const link = card.querySelector<HTMLAnchorElement>("[data-card-link]");
    if (link) {
      link.textContent = f.n;
      link.href = href(f, current);
    }
    const sub = card.querySelector(".card-sub");
    if (sub) sub.textContent = f.a;
    const tags = card.querySelector(".card-tags");
    if (tags) {
      const price = priceOf(f);
      tags.replaceChildren(
        ...[
          f.f ? tag("Featured", "tag-outline") : null,
          price === "paid" ? tag("Paid", "tag-paid") : null,
          price === "freemium" ? tag("Freemium", "tag-freemium") : null,
        ].filter((t): t is HTMLElement => t !== null),
      );
    }

    const foot = card.querySelector(".card-foot");
    if (foot) {
      let first: HTMLElement;
      if (f.v.length > 1) {
        const ul = document.createElement("ul");
        ul.className = "swatches";
        ul.setAttribute("aria-label", `${f.v.length} variants`);
        // Long variant lists would overflow the card; the shown variant always stays visible.
        const max = 6;
        const order = f.v.map((_, i) => i);
        const visible = f.v.length > max ? [current, ...order.filter((i) => i !== current)].slice(0, max) : order;
        for (const i of visible) {
          const v = f.v[i];
          if (!v) continue;
          const [slug, name, kind, tone, packed] = v;
          const b = document.createElement("button");
          b.type = "button";
          b.className = "swatch";
          b.title = name;
          b.setAttribute("aria-label", `Preview ${name}`);
          b.setAttribute("aria-pressed", String(i === current));
          b.setAttribute("style", `--sw-bg:#${packed.slice(0, 6)};--sw-fg:#${packed.slice(17 * 6, 18 * 6)}`);
          Object.assign(b.dataset, { swatch: "", href: href(f, i), variant: slug, kind, tone, c: packed });
          if (i === f.d) b.dataset.default = "";
          const li = document.createElement("li");
          li.append(b);
          ul.append(li);
        }
        if (f.v.length > visible.length) {
          const li = document.createElement("li");
          li.className = "swatch-more";
          li.title = `${f.v.length} variants`;
          li.textContent = `+${f.v.length - visible.length}`;
          ul.append(li);
        }
        first = ul;
      } else {
        first = document.createElement("span");
        first.className = "card-editors";
        first.textContent = "1 variant";
      }
      foot.replaceChildren(first, editorLabel(d, f));
    }
    return card;
  }

  /** Server-rendered cards (featured ones, and the grid before the index loads). */
  function pickDomVariant(card: HTMLElement): void {
    const swatches = [...card.querySelectorAll<HTMLElement>("[data-swatch]")];
    if (swatches.length === 0) return;
    const fits = (s: HTMLElement) => lookMatches(s.dataset.kind ?? "", s.dataset.tone ?? "");
    const user = swatches.find((s) => s.dataset.variant === card.dataset.picked);
    const pick = user && fits(user) ? user : lookFiltering() ? swatches.find(fits) : (swatches.find((s) => s.dataset.default !== undefined) ?? swatches[0]);
    if (pick) selectVariant(card, pick);
  }

  function renderGrid(): void {
    if (!data || !grid) return;
    const d = data;
    const cards = results
      .slice(0, shown)
      .map((f) => buildCard(d, f))
      .filter((c): c is HTMLElement => c !== null);
    grid.replaceChildren(...cards);
    if (more) more.hidden = results.length <= shown;
  }

  function apply(): void {
    if (data) {
      const editorIndex = editor ? data.editors.findIndex((e) => e.id === editor) : -1;
      results = data.families.filter((f) => matches(f, editorIndex));
      if (state.sort === "name") results = [...results].sort((a, b) => a.n.localeCompare(b.n));
      shown = PAGE;
      renderGrid();
      if (count) count.textContent = `${results.length} ${results.length === 1 ? "theme" : "themes"}`;
      if (shortCount) shortCount.textContent = String(results.length);
      if (empty) empty.hidden = results.length > 0;
    }
    for (const card of featuredSection?.querySelectorAll<HTMLElement>("[data-card]") ?? []) pickDomVariant(card);

    const active = filtersActive();
    if (featuredSection) featuredSection.hidden = active;
    if (sidebarReset) sidebarReset.hidden = !active;
    // The search box is always in view, so the badge counts only the panel's filters.
    const n = (state.kind ? 1 : 0) + (state.price ? 1 : 0) + state.tone.size;
    if (badge) {
      badge.hidden = n === 0;
      badge.textContent = String(n);
    }
    for (const button of root?.querySelectorAll<HTMLButtonElement>("[data-filter]") ?? []) {
      const key = button.dataset.filter;
      const value = button.dataset.value ?? "";
      const pressed = key === "tone" ? state.tone.has(value) : key === "kind" ? state.kind === value : state.price === value;
      button.setAttribute("aria-pressed", String(pressed));
    }
    syncUrl();
  }

  /** Apply now for the controls, and again once the index is there. */
  function update(): void {
    apply();
    if (!data) {
      root?.setAttribute("aria-busy", "true");
      void loadData().then((d) => {
        root?.removeAttribute("aria-busy");
        if (!d || data) return;
        data = d;
        apply();
      });
    }
  }

  function queryString(): string {
    const p = new URLSearchParams();
    if (state.q) p.set("q", state.q);
    if (state.kind) p.set("kind", state.kind);
    if (state.price) p.set("price", state.price);
    if (state.tone.size) p.set("tone", [...state.tone].join(","));
    if (state.sort !== "popular") p.set("sort", state.sort);
    const s = p.toString();
    return s ? `?${s}` : "";
  }

  function syncUrl(): void {
    const qs = queryString();
    history.replaceState(null, "", location.pathname + qs);
    for (const link of root?.querySelectorAll<HTMLAnchorElement>("[data-keep-query]") ?? []) {
      const url = new URL(link.href);
      const keep = new URLSearchParams(qs);
      url.search = keep.toString();
      link.href = url.toString();
    }
  }

  root.addEventListener("variant-picked", (e) => {
    const card = e.target;
    if (card instanceof HTMLElement && card.dataset.family) picked.set(card.dataset.family, card.dataset.picked ?? "");
  });

  root.addEventListener("click", (e) => {
    const target = e.target;
    if (!(target instanceof Element)) return;

    const button = target.closest<HTMLButtonElement>("[data-filter]");
    if (button) {
      const key = button.dataset.filter as Key | undefined;
      const value = button.dataset.value ?? "";
      if (key === "tone") {
        if (state.tone.has(value)) state.tone.delete(value);
        else state.tone.add(value);
      } else if (key === "kind") {
        state.kind = value;
      } else if (key === "price") {
        state.price = value;
      }
      update();
      return;
    }

    if (target.closest("[data-reset]")) {
      state.q = "";
      state.kind = "";
      state.price = "";
      state.tone.clear();
      for (const i of searchInputs) i.value = "";
      update();
      return;
    }

    if (target.closest("[data-more-button]")) {
      if (data) {
        shown += PAGE * 2;
        renderGrid();
      } else {
        // The first cards are already on the page; show the next ones once the index is in.
        void loadData().then((d) => {
          if (!d || data) return;
          data = d;
          apply();
          shown = PAGE * 3;
          renderGrid();
        });
      }
      return;
    }

    if (target.closest("[data-filters-toggle]")) {
      setPanel(!panel?.classList.contains("open"));
      return;
    }
    if (target.closest("[data-filters-close]")) setPanel(false);
  });

  /** On narrow screens the filters open as a drawer over the page. */
  function setPanel(open: boolean): void {
    if (!panel) return;
    panel.classList.toggle("open", open);
    if (backdrop) backdrop.hidden = !open;
    document.documentElement.classList.toggle("filters-open", open);
    toggle?.setAttribute("aria-expanded", String(open));
    if (open) {
      panel.querySelector<HTMLElement>("[data-filters-close]")?.focus();
      void loadData();
    } else if (panel.contains(document.activeElement)) {
      toggle?.focus();
    }
  }

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && panel?.classList.contains("open")) setPanel(false);
  });
  // Leaving the drawer layout, for example by rotating a tablet, must not leave the page locked.
  matchMedia("(min-width: 961px)").addEventListener("change", (e) => {
    if (e.matches) setPanel(false);
  });

  sortSelect?.addEventListener("change", () => {
    state.sort = sortSelect.value;
    update();
  });

  form?.addEventListener("submit", (e) => e.preventDefault());
  // The header and sidebar search boxes filter the same list and mirror each other.
  for (const i of searchInputs) {
    i.addEventListener("focus", () => void loadData(), { once: true });
    i.addEventListener("input", () => {
      for (const other of searchInputs) if (other !== i) other.value = i.value;
      state.q = i.value.trim();
      update();
    });
  }

  if (filtersActive() || state.sort !== "popular") update();
}
