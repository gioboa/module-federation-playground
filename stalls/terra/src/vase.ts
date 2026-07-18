/** Radius of the clay at evenly spaced heights, from the foot to the rim. */
export type Shape = readonly number[];

export const RINGS = 7;
export const THINNEST = 0.22;
export const WIDEST = 1.15;

export const SHAPES: Record<string, Shape> = {
  Amphora: [0.42, 0.72, 1.0, 1.02, 0.7, 0.36, 0.52],
  Bottle: [0.7, 0.86, 0.84, 0.6, 0.32, 0.26, 0.34],
  Bowl: [0.4, 0.52, 0.68, 0.84, 0.98, 1.08, 1.14],
};

export const GLAZES = {
  "Raw clay": { color: "#c9704a", price: 0 },
  "Sea green": { color: "#3f8f86", price: 400 },
  "Cobalt": { color: "#2d4fa3", price: 600 },
  "Milk": { color: "#f0e8da", price: 300 },
} as const;

export type Glaze = keyof typeof GLAZES;

/** Pulls one ring, and its neighbours a little, as wet clay would. */
export function pull(shape: Shape, ring: number, by: number): Shape {
  return shape.map((radius, i) => {
    const weight = [1, 0.45, 0.1][Math.abs(i - ring)] ?? 0;
    return Math.min(WIDEST, Math.max(THINNEST, radius + by * weight));
  });
}

/** Radius at any height from 0 to 1, along a smooth curve through the rings. */
export function radiusAt(shape: Shape, height: number) {
  const position = height * (shape.length - 1);
  const i = Math.min(shape.length - 2, Math.floor(position));
  const t = position - i;
  const [a, b, c, d] = [shape[i - 1] ?? shape[i], shape[i], shape[i + 1], shape[i + 2] ?? shape[i + 1]];
  const value = 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3);
  return Math.max(THINNEST * 0.9, value);
}

/** Bigger vases need more clay. In cents, rounded to half a euro. */
export function price(shape: Shape, glaze: Glaze) {
  const clay = shape.reduce((sum, radius) => sum + radius, 0) / shape.length;
  return Math.round((900 + clay * 2200) / 50) * 50 + GLAZES[glaze].price;
}

/** A side view, for the basket. */
export function drawing(shape: Shape, glaze: Glaze) {
  const steps = 24;
  const right = Array.from({ length: steps + 1 }, (_, i) => {
    const height = i / steps;
    return [40 + radiusAt(shape, height) * 28, 74 - height * 66] as const;
  });
  const left = right.map(([x, y]) => [80 - x, y] as const).reverse();
  const points = [...right, ...left].map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
  return `<svg viewBox="0 0 80 80"><polygon points="${points}" fill="${GLAZES[glaze].color}" stroke="#7a2a14" stroke-width="2" stroke-linejoin="round"/></svg>`;
}
