import { release } from "./release.ts";
import { demand } from "./rules/demand.ts";
import { green } from "./rules/green.ts";
import type { Fare, Line, Rule } from "./rules/line.ts";
import { distance, start, time } from "./rules/meter.ts";
import { minimum } from "./rules/minimum.ts";

export type { Fare, Line } from "./rules/line.ts";
export { release } from "./release.ts";

export interface Quote {
  lines: Line[];
  total: number;
}

export const RULES: Record<string, Rule[]> = {
  stable: [start, distance, time, demand, minimum],
  // The next release has no busy hours and rewards electric rides.
  canary: [start, distance, time, green, minimum],
};

export function quote(fare: Fare, rules = RULES[release]): Quote {
  const lines: Line[] = [];
  let total = 0;
  for (const rule of rules) {
    const line = rule(fare, total);
    if (!line?.amount) continue;
    lines.push(line);
    total += line.amount;
  }
  return { lines, total };
}
