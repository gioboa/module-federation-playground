import { findPath, formatMoney, type Ride } from "@passaggio/ride";
import { h } from "./dom.ts";

interface Quote {
  lines: { label: string; amount: number }[];
  total: number;
}
export type Quoter = (fare: { kind: Ride["kind"]; km: number; minutes: number; at: number }) => Quote;

/** The price of a finished ride, at the time it was requested. */
export function fare(ride: Ride, quote: Quoter): Quote {
  const { km, minutes } = findPath(ride.pickup, ride.dropoff!);
  return quote({ kind: ride.kind, km, minutes, at: ride.trip!.requestedAt });
}

export function table({ lines, total }: Quote, tip: number) {
  const row = (label: string, amount: number) =>
    h("tr", {}, h("th", { scope: "row" }, label), h("td", {}, formatMoney(amount)));
  return h(
    "table",
    {},
    h("tbody", {}, ...lines.map((line) => row(line.label, line.amount)), ...(tip ? [row("Tip", tip)] : [])),
    h("tfoot", {}, row("Total", total + tip)),
  );
}
