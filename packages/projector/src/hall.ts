import { random } from "./easing.ts";

/** The auditorium, in metres. The screen is at z = 0, and the audience sits towards +z. */
export const HALL = { width: 13.4, depth: 16.5, height: 7.4, screen: { width: 10, height: 10 / 2.39, bottom: 1.35 } } as const;
export const ROWS = ["A", "B", "C", "D", "E", "F", "G", "H"] as const;
export const SEATS = 14;

export interface Place {
  row: number;
  seat: number;
  x: number;
  /** Height of the floor under the seat. */
  y: number;
  z: number;
}

const PITCH = 1.12;
const WIDE = 0.68;
const AISLE = 1;

/** Turns "D7" into a place. Rows bend around the screen, and an aisle runs down the middle. */
export function placeOf(id: string): Place {
  const row = ROWS.indexOf(id[0] as (typeof ROWS)[number]);
  const seat = Number(id.slice(1));
  if (row < 0 || !Number.isInteger(seat) || seat < 1 || seat > SEATS) throw new Error(`There is no seat ${id}`);
  const half = SEATS / 2;
  const x = (seat - half - 0.5) * WIDE + (seat > half ? AISLE / 2 : -AISLE / 2);
  return { row, seat, x, y: row * 0.36, z: 5.4 + row * PITCH - x * x * 0.018 };
}

export const seatIds = ROWS.flatMap((row) => Array.from({ length: SEATS }, (_, i) => `${row}${i + 1}`));

/** Height of the eyes of somebody who sits down. */
const EYES = 1.18;

export function distance(id: string) {
  const { x, y, z } = placeOf(id);
  const { bottom, height } = HALL.screen;
  return Math.hypot(x, y + EYES - bottom - height / 2, z);
}

/** How much of the view the screen fills, from left to right, in degrees. */
export function viewAngle(id: string) {
  const { x, z } = placeOf(id);
  const half = HALL.screen.width / 2;
  return ((Math.atan((half - x) / z) + Math.atan((half + x) / z)) * 180) / Math.PI;
}

/** In cents. The two front rows cost less. */
export const priceOf = (id: string) => (placeOf(id).row < 2 ? 700 : 950);

/** Who is already coming: the same people for the same show, mostly in the good seats. */
export function takenSeats(show: string) {
  const dice = random([...show].reduce((sum, letter) => Math.imul(sum, 31) + letter.charCodeAt(0), 7));
  const busy = 0.18 + dice() * 0.3;
  return seatIds.filter((id) => {
    const { row, x } = placeOf(id);
    const good = 1.5 - Math.abs(row - 4.5) * 0.24 - Math.abs(x) * 0.13;
    return dice() < busy * good;
  });
}
