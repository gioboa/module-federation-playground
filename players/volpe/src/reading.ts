import type { Spot } from "@vetro/court";

export const isDeep = ({ z }: Spot) => z < -5.5;

/** The side of the court that is further from both rivals. */
export function emptyCorner(rivals: readonly Spot[]) {
  const room = (x: number) => Math.min(...rivals.map((rival) => Math.abs(rival.x - x)));
  return room(-3.6) > room(3.6) ? -3.6 : 3.6;
}
