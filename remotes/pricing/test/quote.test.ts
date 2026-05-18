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

