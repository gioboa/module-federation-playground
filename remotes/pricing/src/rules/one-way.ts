import { findRoute, STATIONS } from "@casello/trip";
import type { Rule } from "./line.ts";

const PER_KM = 12;

/** Someone has to drive the car back. */
export const oneWay: Rule = ({ from, to }) => {
  if (from === to) return;
  return { label: `Return from ${STATIONS[to].name}`, amount: findRoute(from, to).km * PER_KM };
};
