import type { SyntaxColors } from "../../../src/lib/types.ts";
import { normColor } from "./palette.ts";

export interface TmRule {
  scope?: string | string[];
  settings?: { foreground?: string; background?: string; fontStyle?: string; [key: string]: unknown };
}

interface Compiled {
  key: string;
  depth: number;
  order: number;
  color: string;
}

/**
 * A minimal TextMate theme matcher. Only single-segment selectors are considered: a selector
 * like "meta.class entity.name" needs a scope stack we don't have, so it is skipped. The most
 * specific prefix match wins; among equals, the later rule wins, as in editors.
 */
export class ScopeResolver {
  private readonly rules: Compiled[] = [];
  readonly globalFg?: string;
  readonly globalBg?: string;
  readonly globalSelection?: string;
  readonly globalLine?: string;
  readonly globalCaret?: string;

  constructor(rules: TmRule[]) {
    let order = 0;
    for (const rule of rules) {
      const settings = rule.settings ?? {};
      if (!rule.scope || (Array.isArray(rule.scope) && rule.scope.length === 0)) {
        const fg = normColor(settings.foreground);
        const bg = normColor(settings.background);
        if (fg && !this.globalFg) this.globalFg = fg;
        if (bg && !this.globalBg) this.globalBg = bg;
        this.globalSelection ??= normColor(settings.selection);
        this.globalLine ??= normColor(settings.lineHighlight);
        this.globalCaret ??= normColor(settings.caret);
        continue;
      }
      const color = normColor(settings.foreground);
      if (!color) continue;
      const selectors = (Array.isArray(rule.scope) ? rule.scope : rule.scope.split(","))
        .map((s) => String(s).trim())
        .filter(Boolean);
      for (const selector of selectors) {
        const withoutExclusions = selector.split(/\s+-\s*/)[0]?.trim() ?? "";
        if (!withoutExclusions || /\s/.test(withoutExclusions)) continue;
        const key = withoutExclusions.replace(/^source\.\w+\s+/, "");
        this.rules.push({ key, depth: key.split(".").length, order: order++, color });
      }
    }
  }

  /** Color for a scope name, with the specificity of the matching rule (0 when nothing matched). */
  match(scope: string): { color: string; depth: number } | undefined {
    let best: Compiled | undefined;
    for (const r of this.rules) {
      if (scope !== r.key && !scope.startsWith(`${r.key}.`)) continue;
      if (!best || r.depth > best.depth || (r.depth === best.depth && r.order > best.order)) best = r;
    }
    return best ? { color: best.color, depth: best.depth } : undefined;
  }

  /** First probe that matches anything. */
  first(probes: string[]): string | undefined {
    for (const p of probes) {
      const m = this.match(p);
      if (m) return m.color;
    }
    return undefined;
  }

  syntax(): Partial<SyntaxColors> {
    return {
      comment: this.first(["comment.line.double-slash.ts", "comment.block", "comment"]),
      keyword: this.first(["keyword.control.flow.ts", "keyword.control.import.ts", "keyword.control", "storage.type.ts", "keyword", "storage"]),
      string: this.first(["string.quoted.double.ts", "string.quoted", "string"]),
      number: this.first(["constant.numeric.decimal.ts", "constant.numeric"]),
      function: this.first(["entity.name.function.ts", "meta.function-call.ts entity.name.function", "support.function", "variable.function"]),
      type: this.first(["entity.name.type.interface.ts", "entity.name.type", "support.type", "entity.name.class", "support.class"]),
      variable: this.first(["variable.other.readwrite.ts", "variable.other", "variable"]),
      constant: this.first(["constant.language.boolean.true.ts", "constant.language", "variable.other.constant", "constant"]),
      operator: this.first(["keyword.operator.assignment.ts", "keyword.operator"]),
      tag: this.first(["entity.name.tag.html", "entity.name.tag"]),
      attribute: this.first(["entity.other.attribute-name.html", "entity.other.attribute-name"]),
      punctuation: this.first(["punctuation.separator.comma.ts", "punctuation.terminator.statement.ts", "punctuation.separator", "punctuation"]),
    };
  }
}
