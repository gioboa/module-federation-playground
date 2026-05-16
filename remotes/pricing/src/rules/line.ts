import type { Trip } from "@casello/trip";

export interface Line {
  label: string;
  /** Cents. Negative for a discount. */
  amount: number;
}

/** A rule looks at the trip and the price so far, and may add a line. */
export type Rule = (trip: Trip, subtotal: number) => Line | undefined;
