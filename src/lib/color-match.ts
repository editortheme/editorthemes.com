/**
 * Perceptual color search over packed theme colors.
 *
 * Distance is Euclidean in OKLab (the same comparison nvimcolors.com uses): each
 * theme is scored by its closest background, accent, or syntax color, with a small
 * bias so an equal match prefers the background. Callers rank by that score.
 */
import { oklab } from "./color";
import { MATCH_ROLES } from "./vars";

/** OKLab distance past the best match that still counts as close. */
export const COLOR_SLACK = 0.04;
/** Always keep at least this many ranked themes when the catalog has them. */
export const COLOR_MIN = 12;
/** Cap the ranked list so a shared background does not return the whole catalog. */
export const COLOR_MAX = 48;

export const COLOR_PRESETS: readonly { name: string; hex: string }[] = [
  { name: "Ink", hex: "#1e1e1e" },
  { name: "Navy", hex: "#1a1b26" },
  { name: "Warm", hex: "#282828" },
  { name: "Paper", hex: "#fdf6e3" },
  { name: "Snow", hex: "#fafafa" },
  { name: "Purple", hex: "#c678dd" },
  { name: "Blue", hex: "#7aa2f7" },
  { name: "Green", hex: "#9ece6a" },
];

const HEX6 = /^[0-9a-f]{6}$/i;
const HEX3 = /^[0-9a-f]{3}$/i;

/** `#rrggbb` from a hex string (`#` optional, 3 or 6 digits), or null. */
export function normalizeHex(value: string): string | null {
  const v = value.trim().replace(/^#/, "");
  if (HEX3.test(v)) return `#${[...v].map((c) => c + c).join("").toLowerCase()}`;
  if (HEX6.test(v)) return `#${v.toLowerCase()}`;
  return null;
}

/** OKLab of each match role, 3 floats per role, or null when the packed string is unusable. */
export function roleLabs(packed: string): Float32Array | null {
  const need = Math.max(...MATCH_ROLES.map((role) => role.index)) * 6 + 6;
  if (packed.length < need) return null;
  const out = new Float32Array(MATCH_ROLES.length * 3);
  for (let r = 0; r < MATCH_ROLES.length; r++) {
    const role = MATCH_ROLES[r];
    if (!role) return null;
    const hex = packed.slice(role.index * 6, role.index * 6 + 6);
    if (!HEX6.test(hex)) return null;
    const [l, a, b] = oklab(`#${hex}`);
    out[r * 3] = l;
    out[r * 3 + 1] = a;
    out[r * 3 + 2] = b;
  }
  return out;
}

export interface RoleScore {
  distance: number;
  role: number;
}

/** Closest match role for a precomputed lab row. */
export function bestRole(labs: Float32Array, q: readonly [number, number, number]): RoleScore {
  let distance = Infinity;
  let role = 0;
  for (let r = 0; r < MATCH_ROLES.length; r++) {
    const spec = MATCH_ROLES[r];
    const l = labs[r * 3];
    const a = labs[r * 3 + 1];
    const b = labs[r * 3 + 2];
    if (!spec || l === undefined || a === undefined || b === undefined) continue;
    const d = Math.hypot(l - q[0], a - q[1], b - q[2]) + spec.bias;
    if (d < distance) {
      distance = d;
      role = r;
    }
  }
  return { distance, role };
}

/**
 * How many leading entries of a distance-sorted list to keep.
 * Near matches of the winner are included, at least `COLOR_MIN` when they exist,
 * and never more than `COLOR_MAX`.
 */
export function closestCount(distances: readonly number[]): number {
  const n = distances.length;
  const best = distances[0];
  if (n === 0 || best === undefined) return 0;
  const cutoff = best + COLOR_SLACK;
  let close = 0;
  while (close < n) {
    const d = distances[close];
    if (d === undefined || d > cutoff) break;
    close++;
  }
  let keep = close < COLOR_MIN ? Math.min(COLOR_MIN, n) : close;
  if (keep > COLOR_MAX) keep = COLOR_MAX;
  return keep;
}
