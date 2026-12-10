import { Easing } from "remotion";

/* Bezier only — never linear. ae(out, in) = After Effects «Easy Ease» with these influences. */
const ae = (outInf: number, inInf: number) => Easing.bezier(outInf, 0, 1 - inInf, 1);

export type Ease = (x: number) => number;
export const E = {
  soft: ae(0.33, 0.33), // AE easy ease — default
  snap: Easing.bezier(0.3, 0, 0.06, 1), // fast start, long settle — text, cards, UI
  heavy: ae(0.62, 0.9), // big panels, camera landings
  light: Easing.bezier(0.22, 0.12, 0.12, 1), // paper, light objects
  cam: ae(0.55, 0.82), // camera moves
  drift: ae(0.4, 0.4), // slow drift inside a shot
  whip: Easing.bezier(0.7, 0, 0.2, 1), // whips: slow-fast-slow, most of the move in the middle
  exit: Easing.bezier(0.6, 0, 0.92, 0.55), // things leaving with momentum
};

export const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
/** progress of t between a and b, eased */
export const pe = (t: number, a: number, b: number, e: Ease = E.snap) => (b <= a ? (t >= b ? 1 : 0) : e(cl((t - a) / (b - a))));
export const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
/** deterministic random 0..1 */
export const rnd = (i: number, s = 1) => {
  const x = Math.sin(i * 127.1 + s * 311.7) * 43758.5453;
  return x - Math.floor(x);
};
/** overshoot pop 0→1 (back-out) */
export const pop = (t: number, t0: number, d = 0.45, over = 1.6) => {
  const p = cl((t - t0) / d);
  if (p <= 0) return 0;
  const x = p - 1;
  return 1 + (over + 1) * x * x * x + over * x * x;
};
/** back-out 0..1 for a normalised x */
export const back = (x: number, c = 1.6) => {
  if (x <= 0) return 0;
  if (x >= 1) return 1;
  const y = x - 1;
  return 1 + (c + 1) * y * y * y + c * y * y;
};
/** decaying shake → [x, y, rotation°] */
export const shake = (t: number, t0: number, amp = 8, dur = 0.5): [number, number, number] => {
  const x = t - t0;
  if (x < 0 || x > dur) return [0, 0, 0];
  const k = Math.pow(1 - x / dur, 2);
  return [amp * k * Math.sin(x * 97 + 1.3) * Math.cos(x * 41), amp * k * Math.sin(x * 83 + 0.4), amp * 0.08 * k * Math.sin(x * 61)];
};
/** log-space zoom (perceptually even) */
export const zoom = (a: number, b: number, p: number) => Math.exp(Math.log(a) + (Math.log(b) - Math.log(a)) * p);

/** darken/lighten a #rrggbb colour (k < 0 darker, k > 0 lighter) */
export const shade = (hex: string, k: number) => {
  const n = parseInt(hex.replace("#", "").slice(0, 6), 16);
  const ch = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((c) => Math.round(k < 0 ? c * (1 + k) : c + (255 - c) * k));
  return `#${ch.map((c) => c.toString(16).padStart(2, "0")).join("")}`;
};
export const rgba = (hex: string, a: number) => {
  const n = parseInt(hex.replace("#", "").slice(0, 6), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
};
