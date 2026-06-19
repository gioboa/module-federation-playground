import { KINDS } from "@passaggio/ride";
import type { Rule } from "./line.ts";

/** Canary only: electric rides cost less. */
export const green: Rule = ({ kind }, subtotal) =>
  KINDS[kind].electric ? { label: "Electric, -20%", amount: -Math.round(subtotal * 0.2) } : undefined;
