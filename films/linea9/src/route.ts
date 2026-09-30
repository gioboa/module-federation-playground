/** The route of the line. Seen from far enough, it is a 9. */
const CORNERS = [
  [14, 118], [44, 118], [80, 82], [80, 28], [62, 10], [32, 10], [14, 28], [14, 48], [32, 66], [80, 66],
] as const;
const BEND = 9;

export interface Point {
  x: number;
  y: number;
}

/** Straight lines and round bends, as one list of points at equal distances. */
function survey() {
  const rough: Point[] = [];
  CORNERS.forEach(([x, y], i) => {
    const before = CORNERS[i - 1];
    const after = CORNERS[i + 1];
    if (!before || !after) return void rough.push({ x, y });
    const towards = ([tx, ty]: readonly [number, number]) => {
      const far = Math.hypot(tx - x, ty - y);
      return { x: x + ((tx - x) / far) * BEND, y: y + ((ty - y) / far) * BEND };
    };
    const [from, to] = [towards(before), towards(after)];
    for (let k = 0; k <= 12; k++) {
      const t = k / 12;
      rough.push({
        x: (1 - t) ** 2 * from.x + 2 * t * (1 - t) * x + t ** 2 * to.x,
        y: (1 - t) ** 2 * from.y + 2 * t * (1 - t) * y + t ** 2 * to.y,
      });
    }
  });
  const points: Point[] = [];
  let left = 0;
  for (let i = 1; i < rough.length; i++) {
    const [a, b] = [rough[i - 1], rough[i]];
    const far = Math.hypot(b.x - a.x, b.y - a.y);
    for (; left < far; left += 0.25) points.push({ x: a.x + ((b.x - a.x) * left) / far, y: a.y + ((b.y - a.y) * left) / far });
    left -= far;
  }
  return points;
}

export const route = survey();
/** The place after a part of the route, from 0 to 1. */
export const along = (part: number) => route[Math.min(route.length - 1, Math.max(0, Math.round(part * (route.length - 1))))];
