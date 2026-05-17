import { fromDay, type Trip } from "@casello/trip";
import type { Rule } from "./line.ts";

const peak = (hour: number, at: number, width: number) => Math.exp(-(((hour - at) / width) ** 2));

/** How busy the desks are, as a change to the rental price: -0.2 to about 0.4. */
export function demandAt({ day, hour }: Pick<Trip, "day" | "hour">) {
  const weekday = fromDay(day).getDay();
  const weekend = weekday === 0 || weekday === 6;
  const rush = weekend ? peak(hour, 11, 3.5) * 0.4 : peak(hour, 8, 2) * 0.35 + peak(hour, 18, 2.5) * 0.45;
  const friday = weekday === 5 && hour >= 14 ? 0.12 : 0;
  return Math.round((rush + friday - 0.2) * 100) / 100;
}

export const demand: Rule = (trip, subtotal) => {
  const change = demandAt(trip);
  if (!change) return;
  return {
    label: change > 0 ? `Busy hour, +${Math.round(change * 100)}%` : `Quiet hour, ${Math.round(change * 100)}%`,
    amount: Math.round(subtotal * change),
  };
};
