// Single-grid ext_linegrid UI. All text and highlight IDs come from Neovim.
type Cell = { text: string; id: number };
type Highlight = {
  foreground?: number;
  background?: number;
  special?: number;
  bold?: boolean;
  italic?: boolean;
  reverse?: boolean;
  underline?: boolean;
  undercurl?: boolean;
  strikethrough?: boolean;
};
type Cursor = { cursor_shape?: string; attr_id?: number };
type Events = {
  grid_resize: [number, number, number];
  grid_clear: [number];
  grid_cursor_goto: [number, number, number];
  grid_line: [number, number, number, [string, number?, number?][]];
  grid_scroll: [number, number, number, number, number, number, number];
  hl_attr_define: [number, Highlight];
  default_colors_set: [number, number];
  mode_info_set: [boolean, Cursor[]];
  mode_change: [string, number];
  flush: [];
};
const blank = { text: " ", id: 0 };
const rgb = (value: number) => "#" + value.toString(16).padStart(6, "0");

export class Grid {
  private rows: Cell[][] = [];
  private colors = new Map<number, Highlight>();
  private cursorRow = 0;
  private cursorCol = 0;
  private modes: Cursor[] = [];
  private mode = 0;
  private fg = 0xffffff;
  private bg = 0;
  private dirty = new Set<number>();
  private width = 0;

  constructor(private element: HTMLElement) {
    element.replaceChildren();
  }

  measure() {
    const probe = document.createElement("span");
    probe.textContent = "M".repeat(100);
    probe.style.position = "absolute";
    this.element.append(probe);
    const box = probe.getBoundingClientRect();
    probe.remove();
    this.element.style.setProperty("--cell", box.width / 100 + "px");
    return {
      cols: Math.max(20, Math.floor((this.element.clientWidth * 100) / box.width)),
      rows: Math.max(5, Math.floor(this.element.clientHeight / box.height)),
    };
  }

  private invalidate() {
    this.rows.forEach((_, i) => this.dirty.add(i));
  }

  private handlers: { [K in keyof Events]: (...args: Events[K]) => void } = {
    grid_resize: (_, width, height) => {
      this.width = width;
      this.rows = Array.from({ length: height }, (_, i) => {
        const row = this.rows[i]?.slice(0, width) ?? [];
        while (row.length < width) row.push(blank);
        return row;
      });
      this.element.replaceChildren(...this.rows.map(() => document.createElement("div")));
      this.invalidate();
    },
    grid_clear: () => {
      for (const row of this.rows) row.fill(blank);
      this.invalidate();
    },
    grid_line: (_, y, x, cells) => {
      const row = this.rows[y];
      if (!row) return;
      let id = 0;
      for (const [text, highlight, count = 1] of cells) {
        id = highlight ?? id;
        row.fill({ text, id }, x, x + count);
        x += count;
      }
      this.dirty.add(y);
    },
    grid_scroll: (_, top, bottom, left, right, dy, dx) => {
      // Copy before writing so overlapping scroll regions work in both directions.
      const source = this.rows.slice(top, bottom).map((row) => row.slice(left, right));
      for (let y = top; y < bottom; y++) {
        const row = this.rows[y];
        if (!row) continue;
        for (let x = left; x < right; x++) row[x] = source[y + dy - top]?.[x + dx - left] ?? blank;
        this.dirty.add(y);
      }
    },
    grid_cursor_goto: (_, y, x) => {
      this.dirty.add(this.cursorRow);
      this.cursorCol = x;
      this.cursorRow = y;
      this.dirty.add(y);
    },
    hl_attr_define: (id, attrs) => {
      if (this.colors.has(id)) this.invalidate();
      this.colors.set(id, attrs);
    },
    default_colors_set: (fg, bg) => {
      if (fg >= 0) this.fg = fg;
      if (bg >= 0) this.bg = bg;
      const panel = this.element.closest("section")!;
      panel.style.setProperty("--ink", rgb(this.fg));
      panel.style.setProperty("--paper", rgb(this.bg));
      this.invalidate();
    },
    mode_info_set: (_, modes) => {
      this.modes = modes;
    },
    mode_change: (name, index) => {
      this.element.dataset.mode = name;
      this.mode = index;
      this.dirty.add(this.cursorRow);
    },
    flush: () => {
      for (const y of this.dirty) this.paint(y);
      this.dirty.clear();
    },
  };

  redraw(events: unknown[]) {
    for (const event of events) {
      if (!Array.isArray(event)) continue;
      const [name, ...batches] = event;
      if (!Object.hasOwn(this.handlers, name)) continue;
      const handle = this.handlers[name as keyof Events] as (...args: unknown[]) => void;
      for (const args of batches) handle(...args);
    }
  }

  private paint(y: number) {
    const row = this.rows[y];
    const line = this.element.children[y];
    if (!row || !line) return;
    const spans: HTMLElement[] = [];
    const cursor = y === this.cursorRow ? this.cursorCol : -1;
    for (let x = 0; x < this.width;) {
      const start = x;
      const cell = row[x++]!;
      let text = cell.text;
      while (x < this.width && start !== cursor && x !== cursor && row[x]!.id === cell.id) text += row[x++]!.text;
      const span = document.createElement("span");
      span.textContent = text;
      span.style.width = "calc(var(--cell) * " + (x - start) + ")";
      const hl = this.colors.get(cell.id) ?? {};
      let fg = hl.foreground ?? this.fg;
      let bg = hl.background ?? this.bg;
      if (hl.reverse) [fg, bg] = [bg, fg];
      if (start === cursor) {
        const mode = this.modes[this.mode];
        const shape = mode?.cursor_shape ?? "block";
        const attr = this.colors.get(mode?.attr_id ?? 0);
        const color = attr?.background ?? this.fg;
        span.dataset.cursor = shape;
        if (shape === "block") [fg, bg] = [attr?.foreground ?? this.bg, color];
        else span.style.boxShadow = "inset " + (shape === "vertical" ? "2px 0 " : "0 -3px ") + rgb(color);
      }
      if (fg !== this.fg) span.style.color = rgb(fg);
      if (bg !== this.bg) span.style.backgroundColor = rgb(bg);
      if (hl.bold) span.style.fontWeight = "bold";
      if (hl.italic) span.style.fontStyle = "italic";
      if (hl.underline || hl.undercurl || hl.strikethrough) {
        span.style.textDecoration = hl.strikethrough ? "line-through" : hl.undercurl ? "underline wavy" : "underline";
        span.style.textDecorationColor = rgb(hl.special ?? fg);
      }
      spans.push(span);
    }
    line.replaceChildren(...spans);
  }
}
