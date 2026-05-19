import assert from "node:assert/strict";
import test from "node:test";
import type { Trip } from "@casello/trip";
import { quote, quoteByHour } from "../src/quote.ts";
import { demandAt } from "../src/rules/demand.ts";
import { green } from "../src/rules/green.ts";
import { rental } from "../src/rules/rental.ts";

// A Wednesday at 02:00: the quietest price there is.
const trip: Trip = {
  from: "milano", to: "milano", car: "lepre", paint: "#c8321f",
  day: "2027-01-13", hour: 2, days: 1, extras: [], ticket: null,
};

test("a quiet round trip costs the rental less a fifth", () => {
  assert.equal(quote(trip).total, Math.round(3900 * 0.8));
});

test("the total is the sum of its lines, in whole cents", () => {
  const { lines, total } = quote({ ...trip, to: "bari", days: 11, hour: 17, extras: ["seat", "cover"] });
  assert.equal(total, lines.reduce((sum, line) => sum + line.amount, 0));
  assert.ok(lines.every((line) => Number.isInteger(line.amount)));
  assert.equal(lines.length, 6);
});

test("one-way trips pay by distance", () => {
  assert.equal(quote({ ...trip, to: "roma" }).total - quote(trip).total, 595 * 12);
});

test("weekday demand peaks in the morning and the evening", () => {
  const at = (hour: number) => demandAt({ day: trip.day, hour });
  assert.ok(at(8) > at(12) && at(18) > at(13) && at(3) === -0.2);
});

test("quotes every hour of the day", () => {
  const prices = quoteByHour(trip);
  assert.equal(prices.length, 24);
  assert.equal(prices[2], quote(trip).total);
});

test("the green rule only applies to electric cars", () => {
  assert.equal(quote({ ...trip, car: "ghiro" }, [rental, green]).total, 2900 - 435);
  assert.equal(quote(trip, [rental, green]).total, 3900);
});
