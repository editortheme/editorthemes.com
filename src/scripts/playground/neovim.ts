import type { Sample, Scheme } from "../../lib/playground";
import { highlights } from "./colors";
import { Grid } from "./grid";
import { NvimRpc } from "./rpc";

export interface PlaygroundEditor {
  start(scheme: Scheme, file: Sample): Promise<void>;
  setScheme(scheme: Scheme): Promise<void>;
  open(file: Sample): Promise<void>;
  focus?(): void;
  close(): void;
}

const keys: Record<string, string> = {
  Enter: "CR",
  Escape: "Esc",
  Backspace: "BS",
  Delete: "Del",
  Insert: "Insert",
  ArrowDown: "Down",
  ArrowUp: "Up",
  ArrowLeft: "Left",
  ArrowRight: "Right",
  Tab: "Tab",
  Home: "Home",
  End: "End",
  PageUp: "PageUp",
  PageDown: "PageDown",
  " ": "Space",
  "<": "lt",
};

function inputKey(event: KeyboardEvent) {
  if (event.metaKey || event.isComposing || event.key === "Dead") return;
  const special = keys[event.key];
  if (!special && Array.from(event.key).length !== 1 && !/^F\d+$/.test(event.key)) return;
  if (!special && !event.ctrlKey && !event.altKey && Array.from(event.key).length === 1) return event.key;
  const shift = event.shiftKey && (special || event.ctrlKey) && event.key !== "<";
  const modifiers = (event.ctrlKey ? "C-" : "") + (event.altKey ? "M-" : "") + (shift ? "S-" : "");
  return "<" + modifiers + (special ?? event.key) + ">";
}

export class Neovim implements PlaygroundEditor {
  private grid: Grid;
  private rpc: NvimRpc;
  private observer: ResizeObserver;
  private listeners = new AbortController();
  private dimensions = "";

  constructor(
    private element: HTMLElement,
    private samples: Sample[],
    private fail: (error: Error) => void,
    change: (filename: string, scheme: string) => void,
  ) {
    this.grid = new Grid(element);
    this.observer = new ResizeObserver(() => this.resize());
    this.rpc = new NvimRpc((method, args) => {
      if (method === "redraw") this.grid.redraw(args);
      if (method === "playground") change(String(args[0]), String(args[1]));
    }, fail);
  }

  async start(scheme: Scheme, file: Sample) {
    await Promise.all([this.rpc.start(this.samples), document.fonts.load('14px "JetBrains Mono"')]);
    const { cols, rows } = this.grid.measure();
    await this.rpc.request("nvim_ui_attach", [cols, rows, { rgb: true, ext_linegrid: true }]);
    const [channel] = (await this.rpc.request("nvim_get_api_info")) as [number, unknown];
    await this.rpc.request("nvim_exec_lua", [
      `
      local channel = ...
      vim.opt.rtp:prepend("/plugins/catppuccin")
      vim.opt.rtp:prepend("/plugins/tokyo-night")
      vim.cmd("set termguicolors number cursorline hidden nowrap noswapfile nobackup nowritebackup")
      vim.cmd("set laststatus=2 showmode shortmess+=I")
      vim.cmd("filetype on")
      vim.cmd("syntax enable")
      vim.api.nvim_create_autocmd({"BufEnter","ColorScheme"}, {
        callback = function()
          vim.rpcnotify(channel, "playground", vim.fn.expand("%:t"), vim.g.colors_name or "")
        end,
      })
    `,
      [channel],
    ]);
    await this.open(file);
    await this.setScheme(scheme);
    this.bindInput();
    this.observer.observe(this.element);
  }

  async setScheme(scheme: Scheme) {
    if (!scheme.command) {
      await this.rpc.request("nvim_exec_lua", [
        'vim.g.colors_name = nil; vim.cmd(...); vim.g.colors_name = "catalog"',
        [highlights(scheme)],
      ]);
      return;
    }
    const active = await this.rpc.request("nvim_exec_lua", [
      `
      local scheme = ...
      vim.cmd.colorscheme(scheme)
      return vim.g.colors_name
    `,
      [scheme.command],
    ]);
    if (active !== scheme.command) throw new Error("Failed to activate " + scheme.command);
  }

  async open(file: Sample) {
    await this.rpc.request("nvim_exec_lua", ['vim.cmd.edit("/samples/" .. ...)', [file.filename]]);
  }

  resize() {
    const { cols, rows } = this.grid.measure();
    if (this.dimensions === cols + ":" + rows) return;
    this.dimensions = cols + ":" + rows;
    void this.rpc.request("nvim_ui_try_resize", [cols, rows]).catch(this.fail);
  }

  private bindInput() {
    const options = { signal: this.listeners.signal };
    const send = (name: string, args: unknown[]) => void this.rpc.request(name, args).catch(this.fail);
    this.element.addEventListener(
      "keydown",
      (e) => {
        if (e.ctrlKey && e.key === "Escape") {
          e.preventDefault();
          document.querySelector<HTMLSelectElement>("#theme")?.focus();
          return;
        }
        if (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === "v") return;
        const key = inputKey(e);
        if (key) {
          e.preventDefault();
          send("nvim_input", [key]);
        }
      },
      options,
    );
    this.element.addEventListener(
      "paste",
      (e) => {
        const text = e.clipboardData?.getData("text/plain");
        if (!text) return;
        e.preventDefault();
        if (new TextEncoder().encode(text).length < 128 * 1024) send("nvim_paste", [text, true, -1]);
      },
      options,
    );
    const mouse = (event: MouseEvent, button: string, action: string) => {
      const box = this.element.getBoundingClientRect();
      const row = Math.floor((event.clientY - box.top) / parseFloat(getComputedStyle(this.element).lineHeight));
      const col = Math.floor((event.clientX - box.left) / parseFloat(this.element.style.getPropertyValue("--cell")));
      send("nvim_input_mouse", [button, action, "", 0, row, col]);
    };
    this.element.addEventListener(
      "mousedown",
      (e) => {
        if (e.button !== 0) return;
        e.preventDefault();
        this.element.focus();
        mouse(e, "left", "press");
      },
      options,
    );
    this.element.addEventListener(
      "mousemove",
      (e) => {
        if (e.buttons === 1) mouse(e, "left", "drag");
      },
      options,
    );
    this.element.addEventListener(
      "mouseup",
      (e) => {
        if (e.button === 0) mouse(e, "left", "release");
      },
      options,
    );
    this.element.addEventListener(
      "wheel",
      (e) => {
        if (e.ctrlKey || !e.deltaY) return;
        e.preventDefault();
        mouse(e, "wheel", e.deltaY > 0 ? "down" : "up");
      },
      { ...options, passive: false },
    );
  }

  close() {
    this.observer.disconnect();
    this.listeners.abort();
    this.rpc.close();
  }
}
