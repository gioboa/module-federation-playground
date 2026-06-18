import type { KindId } from "@passaggio/ride";

export interface Fare {
  kind: KindId;
  km: number;
  minutes: number;
  /** When the ride was requested, or now while choosing. */
  at: number;
}

export interface Line {
  label: string;
  /** Cents. Negative for a discount. */
  amount: number;
}

/** A rule looks at the ride and the price so far, and may add a line. */
export type Rule = (fare: Fare, subtotal: number) => Line | undefined;
