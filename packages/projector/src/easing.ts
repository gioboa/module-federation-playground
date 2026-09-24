const clamp = (value: number) => Math.min(1, Math.max(0, value));

/** How far a moment is between two others, from 0 to 1. */
export const span = (time: number, from: number, to: number) => clamp((time - from) / (to - from));

export const ease = {
  in: (t: number) => t ** 3,
  out: (t: number) => 1 - (1 - t) ** 3,
  both: (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2),
  /** Leaves slowly, arrives very slowly. */
  glide: (t: number) => (t >= 1 ? 1 : 1 - 2 ** (-10 * t)),
};

/** Fades in and out again: 1 between the two fades, 0 outside. */
export const pulse = (time: number, from: number, to: number, fade = 0.6) =>
  Math.min(span(time, from, from + fade), 1 - span(time, to - fade, to));

/** A list of numbers from 0 to 1 that is always the same for the same seed. */
export function random(seed: number) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let mixed = Math.imul(state ^ (state >>> 15), state | 1);
    mixed ^= mixed + Math.imul(mixed ^ (mixed >>> 7), mixed | 61);
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296;
  };
}

/** Smooth movement from -1 to 1 that never repeats soon. */
export const noise = (time: number, seed: number) =>
  (Math.sin(time * 1.1 + seed * 12.9) + Math.sin(time * 1.73 + seed * 78.2) + Math.sin(time * 0.61 + seed * 37.7)) / 3;
