export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const prog = (t: number, a: number, b: number) => (b === a ? (t >= b ? 1 : 0) : clamp((t - a) / (b - a)));
export const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
export const easeOut = (p: number) => 1 - Math.pow(1 - p, 3);
export const easeInOut = (p: number) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2);
export const easeOutBack = (p: number) => {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(p - 1, 3) + c1 * Math.pow(p - 1, 2);
};

/** 0→1 pop-in starting at `at` (seconds) over `dur`, with overshoot. */
export const popIn = (t: number, at: number, dur = 0.27) => {
  const p = prog(t, at, at + dur);
  return p <= 0 ? 0 : easeOutBack(p);
};

/** Visibility 0..1 for something shown from `at` to `until` with fades. */
export const visible = (t: number, at: number, until = Infinity, fadeIn = 0.27, fadeOut = 0.35) =>
  Math.min(easeOut(prog(t, at, at + fadeIn)), 1 - easeOut(prog(t, until - fadeOut, until)));
