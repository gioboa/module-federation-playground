export const TAU = Math.PI * 2;
export const clamp = (value: number, min = 0, max = 1) => Math.min(max, Math.max(min, value));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** Signed way from one angle to another, the short way round. */
export const arc = (from: number, to: number) => {
  const turn = (((to - from) % TAU) + TAU) % TAU;
  return turn > Math.PI ? turn - TAU : turn;
};

/** Turns an angle towards another one, by a limited amount. */
export const turnTowards = (from: number, to: number, most: number) => from + clamp(arc(from, to), -most, most);
