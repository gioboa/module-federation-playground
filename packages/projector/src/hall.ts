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
