/**
 * The header "find by color" control: a swatch button, a popover with a color
 * input, a hex field and preset swatches, and a clear button.
 */
import { normalizeHex } from "../lib/color-match";

export interface ColorFind {
  setColor(color: string | null): void;
}

export function mountColorFind(
  root: HTMLElement,
  options: { color?: string | null; onChange: (color: string | null) => void },
): ColorFind {
  if (root.dataset.mounted === "1") {
    return { setColor: () => {} };
  }
  root.dataset.mounted = "1";

  const trigger = root.querySelector<HTMLButtonElement>(".color-find-btn");
  const panel = root.querySelector<HTMLElement>(".color-find-panel");
  const picker = root.querySelector<HTMLInputElement>("input[type=color]");
  const hex = root.querySelector<HTMLInputElement>(".color-find-hex");
  const hidden = root.querySelector<HTMLInputElement>("[data-color-value]");
  const presets = [...root.querySelectorAll<HTMLButtonElement>("[data-preset]")];
  if (!trigger || !panel || !picker || !hex) return { setColor: () => {} };
  const button: HTMLButtonElement = trigger;
  const dialog: HTMLElement = panel;
  const colorInput: HTMLInputElement = picker;
  const hexInput: HTMLInputElement = hex;

  function paint(color: string | null): void {
    const on = color !== null;
    button.classList.toggle("is-set", on);
    button.style.setProperty("--picked", color ?? "transparent");
    button.setAttribute("aria-label", on ? `Find themes by color, ${color}` : "Find themes by color");
    for (const clear of root.querySelectorAll<HTMLElement>(".color-find-clear")) clear.hidden = !on;
    colorInput.value = color ?? "#1a1b26";
    if (color === null || document.activeElement !== hexInput) hexInput.value = color ?? "";
    if (hidden) {
      hidden.disabled = !on;
      hidden.value = color ? color.slice(1) : "";
    }
    for (const preset of presets) preset.setAttribute("aria-pressed", String(preset.dataset.preset === color));
  }

  function commit(color: string | null): void {
    paint(color);
    options.onChange(color);
  }

  function open(): void {
    dialog.hidden = false;
    button.setAttribute("aria-expanded", "true");
  }

  function close(): void {
    dialog.hidden = true;
    button.setAttribute("aria-expanded", "false");
  }

  button.addEventListener("click", () => {
    if (dialog.hidden) open();
    else close();
  });

  for (const clear of root.querySelectorAll<HTMLButtonElement>("[data-color-clear]")) {
    clear.addEventListener("click", (e) => {
      e.stopPropagation();
      commit(null);
    });
  }

  colorInput.addEventListener("input", () => {
    const next = normalizeHex(colorInput.value);
    if (next) commit(next);
  });

  // Three-digit shorthand waits until Enter, so typing a six-digit hex is not applied early.
  const fromHex = (value: string, allowShort: boolean): string | null => {
    const body = value.trim().replace(/^#/, "");
    if (!allowShort && body.length < 6) return null;
    return normalizeHex(value);
  };

  hexInput.addEventListener("input", () => {
    const next = fromHex(hexInput.value, false);
    if (next) commit(next);
  });

  hexInput.addEventListener("keydown", (e) => {
    if (e.key !== "Enter") return;
    e.preventDefault();
    const next = fromHex(hexInput.value, true);
    if (next) commit(next);
    close();
    button.focus();
  });

  for (const preset of presets) {
    preset.addEventListener("click", () => {
      const next = normalizeHex(preset.dataset.preset ?? "");
      if (!next) return;
      commit(next);
      close();
      button.focus();
    });
  }

  document.addEventListener(
    "keydown",
    (e) => {
      if (e.key !== "Escape" || dialog.hidden) return;
      e.preventDefault();
      e.stopPropagation();
      close();
      button.focus();
    },
    true,
  );

  document.addEventListener("pointerdown", (e) => {
    if (dialog.hidden) return;
    const target = e.target;
    if (target instanceof Node && root.contains(target)) return;
    close();
  });

  paint(options.color ?? null);
  return { setColor: paint };
}
