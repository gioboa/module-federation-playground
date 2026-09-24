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
