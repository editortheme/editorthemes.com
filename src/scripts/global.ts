import { normalizeHex } from "../lib/color-match";
import "./cards";
import { mountColorFind } from "./color-find";

const input = document.querySelector<HTMLInputElement>("#q");

// The full placeholder fits the desktop field. On a phone the color button leaves less room.
const narrowSearch = matchMedia("(max-width: 860px)");
const fullPlaceholder = input?.placeholder ?? "";
function fitPlaceholder(): void {
  if (!input || !fullPlaceholder) return;
  input.placeholder = narrowSearch.matches ? "Search themes" : fullPlaceholder;
}
narrowSearch.addEventListener("change", fitPlaceholder);
fitPlaceholder();

// Browse pages filter in place. Everywhere else, a chosen color opens that search on the destination page.
const colorRoot = document.querySelector<HTMLElement>("[data-color-find]");
if (colorRoot && !document.querySelector("[data-browse]")) {
  const form = colorRoot.closest("form");
  mountColorFind(colorRoot, {
    color: normalizeHex(new URLSearchParams(location.search).get("color") ?? ""),
    onChange(color) {
      const action = form?.getAttribute("action") || "/";
      const url = new URL(action, location.origin);
      const q = input?.value.trim() ?? "";
      if (q) url.searchParams.set("q", q);
      if (color) url.searchParams.set("color", color.slice(1));
      location.assign(`${url.pathname}${url.search}`);
    },
  });
}

document.addEventListener("keydown", (e) => {
  if (e.key !== "/" || e.metaKey || e.ctrlKey || e.altKey) return;
  const target = e.target;
  if (target instanceof HTMLElement && (target.isContentEditable || target.closest("input, textarea, select"))) return;
  e.preventDefault();
  input?.focus();
  input?.select();
});

let toastTimer: number | undefined;

export function toast(message: string): void {
  const el = document.querySelector<HTMLElement>("[data-toast]");
  if (!el) return;
  el.textContent = message;
  el.classList.add("show");
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => el.classList.remove("show"), 1600);
}

document.addEventListener("click", async (e) => {
  const target = e.target;
  if (!(target instanceof Element)) return;
  const button = target.closest<HTMLElement>("[data-copy]");
  if (!button) return;
  const text = button.dataset.copy ?? "";
  try {
    await navigator.clipboard.writeText(text);
    toast(text.length > 24 ? "Copied" : `Copied ${text}`);
  } catch {
    toast("Could not copy");
  }
});
