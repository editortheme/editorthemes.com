import { Terminal } from "@xterm/xterm";
import { FitAddon } from "@xterm/addon-fit";
import "@xterm/xterm/css/xterm.css";
import type { Sample, Scheme } from "../../lib/playground";
import { palette } from "./colors";

function helixTheme(scheme: Scheme) {
  const { ui: u, syntax: s } = palette(scheme);
  return Object.entries({
    "ui.background": { bg: u.bg },
    "ui.text": u.fg,
    "ui.linenr": u.muted,
    "ui.linenr.selected": u.accent,
    "ui.selection": { bg: u.selection },
    "ui.cursor": { fg: u.bg, bg: u.cursor },
    "ui.statusline": { fg: u.bg, bg: u.accent },
    "ui.virtual": u.muted,
    "ui.popup": { fg: u.fg, bg: u.panel },
    "ui.menu": { fg: u.fg, bg: u.panel },
    ...s,
    "constant.numeric": s.number,
  })
    .map(
      ([key, value]) =>
        '"' +
        key +
        '" = ' +
        (typeof value === "string"
          ? '"' + value + '"'
          : "{ " +
            Object.entries(value)
              .map(([k, v]) => k + ' = "' + v + '"')
              .join(", ") +
            " }"),
    )
    .join("\n");
}

export class TerminalEditor {
  private terminal = new Terminal({
    fontFamily: '"JetBrains Mono", monospace',
    fontSize: 14,
    lineHeight: 1.35,
    allowTransparency: false,
    scrollback: 0,
    drawBoldTextInBrightColors: false,
    minimumContrastRatio: 1,
  });
  private fit = new FitAddon();
  private worker: Worker;
  private input = new SharedArrayBuffer(65544);
  private size = new Int32Array(new SharedArrayBuffer(12));
  private observer = new ResizeObserver(() => this.resize());
  private timer?: number;
  private queue: Uint8Array[] = [];
  private closed = false;

  constructor(
    private element: HTMLElement,
    private samples: Sample[],
    private fail: (error: Error) => void,
    _change: unknown,
    private runtime: string,
    private schemes: Scheme[],
  ) {
    this.worker = new Worker("/playground/" + runtime + "-worker.js");
    this.worker.onerror = (event) => fail(new Error(event.message));
    this.terminal.loadAddon(this.fit);
    this.terminal.open(element);
    this.terminal.onData((text) => this.write(text));
  }
  private name(s: Scheme) {
    return s.command ?? "catalog" + this.schemes.indexOf(s);
  }

  async start(scheme: Scheme, file: Sample) {
    await document.fonts.load('14px "JetBrains Mono"');
    if (this.closed) return;
    this.fit.fit();
    this.size[1] = this.terminal.cols;
    this.size[2] = this.terminal.rows;
    this.paint(scheme);
    const themes: Record<string, string> = {};
    if (this.runtime === "helix") {
      for (const s of this.schemes) if (!s.command) themes["themes/" + this.name(s) + ".toml"] = helixTheme(s);
    }
    this.observer.observe(this.element);
    await new Promise<void>((resolve) => {
      this.worker.onmessage = ({ data }) => {
        if (data.type === "terminal-output-bytes") {
          this.terminal.write(new Uint8Array(data.bytes), () => {
            if (this.terminal.buffer.active.getLine(0)?.translateToString(true).trim()) resolve();
          });
        } else if (data.type === "exit") this.fail(new Error(this.runtime + " exited"));
        else if (data.type === "error") this.fail(new Error(data.message));
      };
      this.worker.postMessage({
        input: this.input,
        size: this.size,
        samples: this.samples,
        first: this.samples.indexOf(file),
        cols: this.terminal.cols,
        rows: this.terminal.rows,
        themes,
        theme: this.name(scheme),
      });
    });
  }
  private paint(scheme: Scheme) {
    const { ui: u, syntax: s } = palette(scheme);
    const section = this.element.closest("section")!;
    section.style.setProperty("--paper", u.bg);
    section.style.setProperty("--ink", u.fg);
    this.terminal.options.theme = {
      background: u.bg,
      foreground: u.fg,
      cursor: u.cursor,
      cursorAccent: u.bg,
      selectionBackground: u.selection,
      black: u.bg,
      red: u.red,
      green: s.string,
      yellow: s.constant,
      blue: s.function,
      magenta: s.keyword,
      cyan: s.type,
      white: u.fg,
      brightBlack: s.comment,
      brightRed: u.red,
      brightGreen: u.selection,
      brightYellow: s.number,
      brightBlue: s.variable,
      brightMagenta: s.operator,
      brightCyan: u.accent,
      brightWhite: u.fg,
    };
  }
  private async command(value: string) {
    this.write("\x1b");
    await new Promise((resolve) => setTimeout(resolve, 150));
    if (this.closed) return;
    // Wait for Helix to finish the command palette before returning input
    // to the visitor. Its WASIX terminal processes stdin one byte at a time.
    const last = () => this.terminal.buffer.active.getLine(this.terminal.rows - 1)?.translateToString(true);
    this.write(":" + value + "\r");
    for (let i = 0; i < 100 && !this.closed; i++) {
      await new Promise((resolve) => setTimeout(resolve, 35));
      if (i >= 4 && !last()?.startsWith(":")) return;
    }
  }
  async setScheme(scheme: Scheme) {
    this.paint(scheme);
    if (this.runtime === "helix") await this.command("theme " + this.name(scheme));
  }
  async open(file: Sample) {
    if (this.runtime === "helix") {
      await this.command("open /tmp/" + file.filename);
    } else this.write("\x03" + this.samples.indexOf(file));
  }
  private write(text: string) {
    const bytes = new TextEncoder().encode(text);
    if (this.runtime === "helix") return this.worker.postMessage(bytes);
    if (bytes.length > this.input.byteLength - 8) return;
    this.queue.push(bytes);
    if (!this.timer) this.flush();
  }
  // Wasmacs clears the byte count after copying the previous input.
  private flush() {
    this.timer = undefined;
    const signal = new Int32Array(this.input, 0, 2);
    if (!Atomics.load(signal, 1)) {
      const chunk = this.queue.shift()!;
      new Uint8Array(this.input, 8).set(chunk);
      Atomics.store(signal, 1, chunk.length);
      Atomics.add(signal, 0, 1);
      Atomics.notify(signal, 0);
    }
    if (this.queue.length) this.timer = window.setTimeout(() => this.flush(), 4);
  }
  private resize() {
    if (this.runtime === "helix") {
      // This WASIX build has a fixed PTY size. Keep the entire grid visible.
      const screen = this.element.querySelector<HTMLElement>(".xterm-screen");
      if (!screen || !screen.clientWidth) return;
      const scale = Math.min(
        this.element.clientWidth / screen.clientWidth,
        this.element.clientHeight / screen.clientHeight,
      );
      this.terminal.element!.style.transformOrigin = "top left";
      this.terminal.element!.style.transform = "scale(" + scale + ")";
      return;
    }
    this.fit.fit();
    Atomics.store(this.size, 1, this.terminal.cols);
    Atomics.store(this.size, 2, this.terminal.rows);
    Atomics.add(this.size, 0, 1);
    const signal = new Int32Array(this.input, 0, 2);
    Atomics.add(signal, 0, 1);
    Atomics.notify(signal, 0);
  }
  focus() {
    this.terminal.focus();
  }
  close() {
    this.closed = true;
    clearTimeout(this.timer);
    this.observer.disconnect();
    this.worker.terminate();
    this.terminal.dispose();
  }
}
