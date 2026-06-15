import type { KindId } from "./kinds.ts";

/** A requested ride. Everything else about it follows from these values. */
export interface Trip {
  /** Index of the driver, and the junction they start from. */
  driver: number;
  from: number;
  pin: string;
  requestedAt: number;
  boardedAt: number | null;
  /** 0 until rated, then 1 to 5. */
  stars: number;
  /** Cents. */
  tip: number;
}

export interface Ride {
  pickup: number;
  dropoff: number | null;
  kind: KindId;
  trip: Trip | null;
}

/** What framework-agnostic remotes expose. Returns the unmount function. */
export type Mount = (element: HTMLElement) => () => void;
