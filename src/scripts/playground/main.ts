import type { Sample, Scheme } from "../../lib/playground";
import type { PlaygroundEditor } from "./neovim";

const main = document.querySelector("main")!;
const runtime = main.dataset.runtime!;
const title = main.dataset.title!;
const fidelity = document.querySelector("#fidelity")!;
const schemes: Scheme[] = JSON.parse(main.dataset.schemes!);
const samples: Sample[] = JSON.parse(main.dataset.samples!);
const grid = document.querySelector<HTMLElement>("#grid")!;
const status = document.querySelector<HTMLElement>("#status")!;
const theme = document.querySelector<HTMLSelectElement>("#theme")!;
const variant = document.querySelector<HTMLSelectElement>("#variant")!;
const back = document.querySelector<HTMLAnchorElement>("#back")!;
const files = [...document.querySelectorAll<HTMLButtonElement>("[data-file]")];
const expand = document.querySelector<HTMLButtonElement>("#expand")!;
const reset = document.querySelector<HTMLButtonElement>("#reset")!;
const params = new URLSearchParams(location.search);
let scheme =
  schemes.find((s) => s.theme === params.get("theme") && s.variant === params.get("variant")) ??
  schemes.find((s) => s.theme === params.get("theme")) ??
  schemes.find((s) => s.theme === "catppuccin" && s.variant === "mocha") ??
  schemes[0]!;
let file = samples.find((s) => s.id === (params.get("lang") ?? (runtime === "helix" ? "py" : "ts"))) ?? samples[0]!;
let editor: PlaygroundEditor | undefined;
let generation = 0;
let timeout: number | undefined;

function sync() {
  fidelity.textContent = scheme.command
    ? "Native " + title + " color scheme."
    : "Approximate colors from the catalog, applied in " + title + ". The original theme plugin is not loaded.";
  if (runtime === "helix" && file.id === "ts") fidelity.textContent += " TypeScript uses plain text in this build.";
  theme.value = scheme.theme;
  const choices = schemes.filter((s) => s.theme === scheme.theme);
  variant.replaceChildren(...choices.map((s) => new Option(s.label, s.variant)));
  variant.value = scheme.variant;
  for (const button of files) button.setAttribute("aria-pressed", String(button.dataset.file === file.id));
  back.href = scheme.back;
  document.title = scheme.name + " " + scheme.label + " in " + title + " · editorthemes";
  const search = new URLSearchParams({ theme: scheme.theme, variant: scheme.variant, lang: file.id });
  history.replaceState(null, "", location.pathname + "?" + search);
}

function focusEditor() {
  if (editor?.focus) editor.focus();
  else grid.focus({ preventScroll: true });
}

grid.addEventListener("focus", () => editor?.focus?.());
grid.addEventListener(
  "keydown",
  (event) => {
    if (event.ctrlKey && event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      theme.focus();
    }
  },
  true,
);

function enabled(ready: boolean) {
  for (const control of [theme, variant, ...files]) control.disabled = !ready;
  grid.tabIndex = ready ? 0 : -1;
}

function stop() {
  generation++;
  clearTimeout(timeout);
  const previous = editor;
  editor = undefined;
  previous?.close();
  enabled(false);
  grid.replaceChildren();
}

function message(text: string) {
  status.hidden = false;
  status.textContent = text;
}

async function start() {
  stop();
  sync();
  const id = generation;
  if (
    !window.crossOriginIsolated ||
    typeof SharedArrayBuffer === "undefined" ||
    typeof WebAssembly === "undefined" ||
    typeof DecompressionStream === "undefined"
  ) {
    message(
      title +
        " needs a browser with shared WebAssembly memory. Open this page directly over HTTPS or use the theme preview.",
    );
    reset.disabled = true;
    return;
  }
  message("Loading " + title + "…");
  let current: PlaygroundEditor | undefined;
  const fail = (error: Error) => {
    if (generation !== id || editor !== current) return;
    stop();
    if (error.message.endsWith(" exited")) message("Session ended. Select Reset to start again.");
    else {
      console.error(error);
      message(title + " couldn’t load this session. Select Reset to retry or go back to the theme preview.");
    }
  };
  try {
    const Editor =
      runtime === "neovim"
        ? (await import("./neovim")).Neovim
        : runtime === "vim"
          ? (await import("./vim")).Vim
          : (await import("./terminal")).TerminalEditor;
    if (generation !== id) return;
    current = editor = new Editor(
      grid,
      samples,
      fail,
      (filename: string, command: string) => {
        if (current !== editor) return;
        scheme = schemes.find((s) => s.command === command) ?? scheme;
        file = samples.find((s) => s.filename === filename) ?? file;
        sync();
      },
      runtime,
      schemes,
    );
    timeout = window.setTimeout(() => fail(new Error("Startup timed out")), 60000);
    await current.start(scheme, file);
    if (generation !== id || editor !== current) return;
    clearTimeout(timeout);
    status.hidden = true;
    enabled(true);
    focusEditor();
  } catch (error) {
    fail(error as Error);
  }
}

async function select(action: (session: PlaygroundEditor) => Promise<void>) {
  const session = editor;
  if (!session) return;
  enabled(false);
  try {
    await action(session);
    if (session !== editor) return;
    sync();
    status.hidden = true;
    enabled(true);
    focusEditor();
  } catch (error) {
    if (session !== editor) return;
    console.error(error);
    sync();
    enabled(true);
    message("Couldn’t switch. Choose another sample or theme, or select Reset.");
  }
}

function chooseScheme() {
  const next =
    schemes.find((s) => s.theme === theme.value && s.variant === variant.value) ??
    schemes.find((s) => s.theme === theme.value)!;
  void select(async (session) => {
    await session.setScheme(next);
    if (session === editor) scheme = next;
  });
}
theme.addEventListener("change", chooseScheme);
variant.addEventListener("change", chooseScheme);
for (const button of files)
  button.addEventListener("click", () => {
    const next = samples.find((s) => s.id === button.dataset.file)!;
    void select(async (session) => {
      await session.open(next);
      if (session === editor) file = next;
    });
  });
reset.addEventListener("click", start);
expand.hidden = !document.fullscreenEnabled;
expand.addEventListener("click", async () => {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await main.requestFullscreen();
  } catch {
    expand.hidden = true;
  }
});
document.addEventListener("fullscreenchange", () => {
  const active = !!document.fullscreenElement;
  expand.setAttribute("aria-pressed", String(active));
  expand.title = active ? "Exit fullscreen" : "Fullscreen";
  expand.setAttribute("aria-label", expand.title);
  focusEditor();
});
window.addEventListener("pagehide", stop);
window.addEventListener("pageshow", (event) => {
  if (event.persisted) void start();
});
void start();
