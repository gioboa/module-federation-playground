import { addDays, FLEET, formatDay, formatHour, STATIONS, type Trip } from "@casello/trip";
import { barcode } from "./barcode.ts";
import { h } from "./dom.ts";

const row = (term: string, value: string, detail: string) =>
  h("div", {}, h("dt", {}, term), h("dd", {}, h("strong", {}, value), detail));

/** The toll-booth ticket. */
export function stub(trip: Trip) {
  const ticket = trip.ticket!;
  const hour = formatHour(trip.hour);
  return h(
    "div",
    { class: "stub" },
    h("h1", {}, "Your ticket"),
    h(
      "dl",
      {},
      row("Pickup", STATIONS[trip.from].name, `${formatDay(trip.day)}, ${hour}`),
      row("Return", STATIONS[trip.to].name, `${formatDay(addDays(trip.day, trip.days))}, ${hour}`),
      row("Car", FLEET[trip.car].name, FLEET[trip.car].kind),
    ),
    barcode(ticket),
    h("p", { class: "code" }, ticket),
  );
}
