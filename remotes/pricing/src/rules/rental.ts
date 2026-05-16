import { FLEET } from "@casello/trip";
import type { Rule } from "./line.ts";

export const rental: Rule = ({ car, days }) => ({
  label: `${FLEET[car].name}, ${days} ${days === 1 ? "day" : "days"}`,
  amount: FLEET[car].rate * days,
});
