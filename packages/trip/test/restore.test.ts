import assert from "node:assert/strict";
import test from "node:test";
import { defaults, restore } from "../src/restore.ts";

const TODAY = "2026-12-29";

test("round-trips a valid trip", () => {
  const trip = { ...defaults(TODAY), from: "bari", car: "falco", extras: ["seat"], ticket: "ABCD-2345" };
  assert.deepEqual(restore(JSON.stringify(trip), TODAY), trip);
});

test("replaces each invalid field and keeps the rest", () => {
  const saved = { from: "atlantis", to: "bari", hour: 99, days: 2.5, extras: ["seat", "seat", "jet"], paint: "red" };
  assert.deepEqual(restore(JSON.stringify(saved), TODAY), {
    ...defaults(TODAY),
    to: "bari",
    extras: ["seat"],
  });
});

test("does not trust inherited property names", () => {
  assert.equal(restore('{"car":"constructor","from":"toString"}', TODAY).car, "lepre");
});

test("survives text that is not a trip", () => {
  for (const text of [null, "", "{", "null", "7", "[]"]) assert.deepEqual(restore(text, TODAY), defaults(TODAY));
});

test("drops the ticket of a pickup in the past", () => {
  const trip = restore(JSON.stringify({ day: "2026-12-01", ticket: "ABCD-2345" }), TODAY);
  assert.equal(trip.day, "2026-12-30");
  assert.equal(trip.ticket, null);
});
