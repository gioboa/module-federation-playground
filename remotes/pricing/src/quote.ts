import type { Trip } from "@casello/trip";
import { release } from "./release.ts";
import { demand } from "./rules/demand.ts";
import { extras } from "./rules/extras.ts";
import { green } from "./rules/green.ts";
import { length } from "./rules/length.ts";
import type { Line, Rule } from "./rules/line.ts";
import { oneWay } from "./rules/one-way.ts";
import { rental } from "./rules/rental.ts";

export type { Line } from "./rules/line.ts";
export { release } from "./release.ts";

export interface Quote {
  lines: Line[];
  total: number;
}

const RULES: Record<string, Rule[]> = {
  stable: [rental, demand, length, oneWay, ...extras],
  // The next release drops the one-way fee and rewards electric cars.
  canary: [rental, demand, length, green, ...extras],
};

export function quote(trip: Trip, rules = RULES[release]): Quote {
  const lines: Line[] = [];
  let total = 0;
  for (const rule of rules) {
    const line = rule(trip, total);
    if (!line?.amount) continue;
    lines.push(line);
    total += line.amount;
  }
  return { lines, total };
}

/** The total for a pickup at each hour of the day. */
export const quoteByHour = (trip: Trip) =>
  Array.from({ length: 24 }, (_, hour) => quote({ ...trip, hour }).total);
