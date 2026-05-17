import { EXTRAS, type ExtraId } from "@casello/trip";
import type { Rule } from "./line.ts";

export const extra =
  (id: ExtraId): Rule =>
  ({ extras, days }) =>
    extras.includes(id) ? { label: EXTRAS[id].name, amount: EXTRAS[id].rate * days } : undefined;

export const extras = (Object.keys(EXTRAS) as ExtraId[]).map(extra);
