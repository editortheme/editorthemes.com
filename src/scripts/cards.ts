/**
 * Variant swatches on theme cards. Hovering a swatch previews that variant; clicking it
 * makes it the card's variant, so the preview stays and the card links to it.
 */
import { packedVars } from "../lib/vars";

function preview(card: HTMLElement, swatch: HTMLElement): void {
  const vars = packedVars(swatch.dataset.c ?? "");
  if (!vars) return;
  // Featured cards carry the theme's colors on the card itself as well as on the preview.
  const targets = [...card.querySelectorAll<HTMLElement>("[data-preview]")];
  if (card.matches("[data-preview]")) targets.push(card);
  for (const el of targets) el.setAttribute("style", vars);
}

/** Make `swatch` the card's selected variant. `byUser` marks it as an explicit choice. */
export function selectVariant(card: HTMLElement, swatch: HTMLElement, byUser = false): void {
  preview(card, swatch);
  const link = card.querySelector<HTMLAnchorElement>("[data-card-link]");
  if (link && swatch.dataset.href) {
    // Keep query parameters other scripts put on the link, such as ?editor=.
    const url = new URL(swatch.dataset.href, location.href);
    url.search = new URL(link.href).search;
    link.href = url.pathname + url.search;
  }
  for (const s of card.querySelectorAll("[data-swatch]")) s.setAttribute("aria-pressed", String(s === swatch));
  if (byUser) {
    card.dataset.picked = swatch.dataset.variant ?? "";
    card.dispatchEvent(new CustomEvent("variant-picked", { bubbles: true }));
  }
}

function swatchOf(target: EventTarget | null): { swatch: HTMLElement; card: HTMLElement } | null {
  if (!(target instanceof Element)) return null;
  const swatch = target.closest<HTMLElement>("[data-swatch]");
  const card = swatch?.closest<HTMLElement>("[data-card]");
  return swatch && card ? { swatch, card } : null;
}

document.addEventListener("click", (e) => {
  const hit = swatchOf(e.target);
  if (hit) selectVariant(hit.card, hit.swatch, true);
});

document.addEventListener("pointerover", (e) => {
  const hit = swatchOf(e.target);
  if (hit) preview(hit.card, hit.swatch);
});

document.addEventListener("pointerout", (e) => {
  const hit = swatchOf(e.target);
  if (!hit) return;
  const current = hit.card.querySelector<HTMLElement>('[data-swatch][aria-pressed="true"]');
  if (current) preview(hit.card, current);
});
