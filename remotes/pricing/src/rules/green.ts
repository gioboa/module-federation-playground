import { FLEET } from "@casello/trip";
import type { Rule } from "./line.ts";

/** Canary only: an electric car pays less. */
export const green: Rule = ({ car }, subtotal) =>
  FLEET[car].power === "Electric"
    ? { label: "Electric, -15%", amount: -Math.round(subtotal * 0.15) }
    : undefined;
