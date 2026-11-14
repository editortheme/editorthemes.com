import { selectVariant } from "./cards";

type Key = "kind" | "price" | "tone";

interface State {
  q: string;
  kind: string;
  price: string;
  tone: Set<string>;
  sort: string;
}

const root = document.querySelector<HTMLElement>("[data-browse]");

if (root) {
  const grid = root.querySelector<HTMLElement>("[data-grid]");
  const cards = [...root.querySelectorAll<HTMLElement>("[data-grid] [data-card]")];
  const allCards = [...root.querySelectorAll<HTMLElement>("[data-card]")];
  const featuredSection = root.querySelector<HTMLElement>("[data-featured-section]");
  const count = root.querySelector<HTMLElement>("[data-count]");
  const empty = root.querySelector<HTMLElement>("[data-empty]");
  const sidebarReset = root.querySelector<HTMLElement>(".filters [data-reset]");
  const sortSelect = root.querySelector<HTMLSelectElement>("[data-sort]");
  const form = document.querySelector<HTMLFormElement>("[data-search-form]");
  const input = document.querySelector<HTMLInputElement>("#q");
  const originalOrder = new Map(cards.map((c, i) => [c, i]));

  const params = new URLSearchParams(location.search);
  const state: State = {
    q: params.get("q") ?? "",
    kind: params.get("kind") ?? "",
    price: params.get("price") ?? "",
    tone: new Set((params.get("tone") ?? "").split(",").filter(Boolean)),
    sort: params.get("sort") ?? "popular",
  };

  if (input) input.value = state.q;
  if (sortSelect) sortSelect.value = state.sort;

  function looksOf(card: HTMLElement): { kind: string; tone: string }[] {
    return (card.dataset.looks ?? "").split(" ").map((pair) => {
      const [kind = "", tone = ""] = pair.split(":");
      return { kind, tone };
    });
  }

  function lookMatches(look: { kind: string; tone: string }): boolean {
    if (state.kind && look.kind !== state.kind) return false;
    if (state.tone.size > 0 && !state.tone.has(look.tone)) return false;
    return true;
  }

  function priceMatches(card: HTMLElement): boolean {
    const p = card.dataset.price;
    if (!state.price) return true;
    if (p === "freemium") return true;
    return p === state.price;
  }

  function queryMatches(card: HTMLElement): boolean {
    if (!state.q) return true;
    const hay = card.dataset.search ?? "";
    return state.q
      .toLowerCase()
      .split(/\s+/)
      .filter(Boolean)
      .every((word) => hay.includes(word));
  }

  /**
   * Show the variant the user picked, as long as it fits the look filters; otherwise the
   * first variant that does, or the default one when no look filter is set.
   */
  function pickVariant(card: HTMLElement): void {
    const swatches = [...card.querySelectorAll<HTMLElement>("[data-swatch]")];
    if (swatches.length === 0) return;
    const fits = (s: HTMLElement): boolean => lookMatches({ kind: s.dataset.kind ?? "", tone: s.dataset.tone ?? "" });
    const picked = swatches.find((s) => s.dataset.variant === card.dataset.picked);
    const filtering = state.kind !== "" || state.tone.size > 0;
    const pick =
      picked && fits(picked)
        ? picked
        : filtering
          ? swatches.find(fits)
          : swatches.find((s) => s.dataset.default !== undefined) ?? swatches[0];
    if (pick) selectVariant(card, pick);
  }

  function filtersActive(): boolean {
    return state.q !== "" || state.kind !== "" || state.price !== "" || state.tone.size > 0;
  }

  function apply(): void {
    let visible = 0;
    for (const card of cards) {
      const show = queryMatches(card) && priceMatches(card) && looksOf(card).some(lookMatches);
      card.hidden = !show;
      if (show) visible++;
    }
    for (const card of allCards) pickVariant(card);

    if (grid) {
      const sorted = [...cards].sort((a, b) => {
        if (state.sort === "name") return (a.dataset.name ?? "").localeCompare(b.dataset.name ?? "");
        return (originalOrder.get(a) ?? 0) - (originalOrder.get(b) ?? 0);
      });
      for (const card of sorted) grid.append(card);
    }

    const active = filtersActive();
    if (featuredSection) featuredSection.hidden = active;
    if (count) count.textContent = `${visible} ${visible === 1 ? "theme" : "themes"}`;
    if (empty) empty.hidden = visible > 0;
    if (sidebarReset) sidebarReset.hidden = !active;

    for (const button of root?.querySelectorAll<HTMLButtonElement>("[data-filter]") ?? []) {
      const key = button.dataset.filter;
      const value = button.dataset.value ?? "";
      const pressed = key === "tone" ? state.tone.has(value) : key === "kind" ? state.kind === value : state.price === value;
      button.setAttribute("aria-pressed", String(pressed));
    }

    syncUrl();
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
      keep.delete("q");
      url.search = keep.toString();
      link.href = url.toString();
    }
  }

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
      apply();
      return;
    }

    if (target.closest("[data-reset]")) {
      state.q = "";
      state.kind = "";
      state.price = "";
      state.tone.clear();
      if (input) input.value = "";
      apply();
      return;
    }

    const toggle = target.closest<HTMLButtonElement>("[data-filters-toggle]");
    if (toggle) {
      const panel = root.querySelector<HTMLElement>("#filters");
      const open = !panel?.classList.contains("open");
      panel?.classList.toggle("open", open);
      toggle.setAttribute("aria-expanded", String(open));
    }
  });

  sortSelect?.addEventListener("change", () => {
    state.sort = sortSelect.value;
    apply();
  });

  form?.addEventListener("submit", (e) => e.preventDefault());
  input?.addEventListener("input", () => {
    state.q = input.value.trim();
    apply();
  });

  apply();
}
export {};
