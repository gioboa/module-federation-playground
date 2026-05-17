import type { Rule } from "./line.ts";

/** Longer rentals cost less per day. */
export const length: Rule = ({ days }, subtotal) => {
  const discount = days >= 10 ? 0.2 : days >= 5 ? 0.1 : 0;
  if (!discount) return;
  return { label: `${days} days, -${discount * 100}%`, amount: -Math.round(subtotal * discount) };
};
