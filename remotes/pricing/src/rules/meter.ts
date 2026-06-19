import { KINDS } from "@passaggio/ride";
import type { Rule } from "./line.ts";

export const start: Rule = ({ kind }) => ({ label: "Pickup", amount: KINDS[kind].rates[0] });

export const distance: Rule = ({ kind, km }) => ({
  label: `${km.toFixed(1)} km`,
  amount: Math.round(KINDS[kind].rates[1] * km),
});

export const time: Rule = ({ kind, minutes }) => ({
  label: `${Math.round(minutes)} min`,
  amount: Math.round(KINDS[kind].rates[2] * minutes),
});
