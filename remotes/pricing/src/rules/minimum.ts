import type { Rule } from "./line.ts";

const MINIMUM = 500;

export const minimum: Rule = (_, subtotal) =>
  subtotal < MINIMUM ? { label: "Minimum fare", amount: MINIMUM - subtotal } : undefined;
