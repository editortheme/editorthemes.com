import { VimWorker, ScreenCanvas } from "vim-wasm";
import type { Sample, Scheme } from "../../lib/playground";
import { highlights, palette } from "./colors";

// Use the low-level worker API so :javascript, exports and clipboard requests
// from the guest have no access to the host page.
export class Vim {
  private worker: VimWorker;
  private screen: ScreenCanvas;
  private ready?: () => void;
  constructor(
    private element: HTMLElement,
    private samples: Sample[],
    fail: (error: Error) => void,
    _change: unknown,
    _runtime: string,
    private schemes: Scheme[],
  ) {
    const canvas = document.createElement("canvas");
    const input = document.createElement("input");
    input.setAttribute("aria-label", "Vim keyboard input");
    element.append(canvas, input);
    this.worker = new VimWorker(
      "/playground/assets/vim/vim.js",
      (msg) => {
        switch (msg.kind) {
          case "draw":
            this.screen.draw(msg.event);
            break;
          case "done":
            this.worker.onEventDone(msg.status);
            break;
          case "started":
            this.screen.onVimInit();
            this.ready?.();
            break;
          case "exit":
            fail(new Error("Vim exited"));
            break;
          case "error":
            fail(new Error(msg.message));
            break;
          case "evalfunc":
            void this.worker.notifyEvalFuncError(
              "Unavailable",
              new Error("Browser integration disabled"),
              msg.notifyOnly,
            );
            break;
          case "read-clipboard:request":
            this.worker.notifyClipboardError();
            break;
        }
      },
      fail,
    );
    this.screen = new ScreenCanvas(this.worker, canvas, input);
  }

  private path(scheme: Scheme) {
    return "/samples/theme" + this.schemes.indexOf(scheme) + ".vim";
  }
  private paint(scheme: Scheme) {
    const { ui } = palette(scheme);
    this.element.closest("section")!.style.setProperty("--paper", ui.bg);
    this.element.closest("section")!.style.setProperty("--ink", ui.fg);
  }

  async start(scheme: Scheme, file: Sample) {
    this.paint(scheme);
    const { width, height } = this.screen.getDomSize();
    const files: Record<string, string> = {};
    for (const s of this.schemes) files[this.path(s)] = highlights(s);
    for (const sample of this.samples) files["/samples/" + sample.filename] = sample.code;
    files["/samples/init.vim"] = [
      "set nocompatible hidden number cursorline nowrap noswapfile nobackup nowritebackup nomodeline",
      "set guifont=JetBrains\\ Mono:h14 laststatus=2",
      "filetype on",
      "syntax enable",
      "source " + this.path(scheme),
    ].join("\n");
    await new Promise<void>((resolve) => {
      this.ready = resolve;
      this.worker.sendStartMessage({
        kind: "start",
        buffer: this.worker.sharedBuffer,
        canvasDomHeight: height,
        canvasDomWidth: width,
        clipboard: false,
        persistent: [],
        fetchFiles: {},
        debug: false,
        perf: false,
        dirs: ["/samples"],
        files,
        cmdArgs: ["-u", "/samples/init.vim", "-i", "NONE", "/samples/" + file.filename],
      });
    });
  }
  async setScheme(scheme: Scheme) {
    await this.worker.requestCmdline("source " + this.path(scheme) + " | redraw!");
    this.paint(scheme);
  }
  async open(file: Sample) {
    await this.worker.requestCmdline("edit /samples/" + file.filename + " | redraw!");
  }
  focus() {
    this.screen.focus();
  }
  close() {
    this.worker.terminate();
    this.screen.onVimExit();
  }
}
