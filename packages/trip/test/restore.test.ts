import assert from "node:assert/strict";
import test from "node:test";
import { defaults, restore } from "../src/restore.ts";

const TODAY = "2026-12-29";

test("round-trips a valid trip", () => {
  const trip = { ...defaults(TODAY), from: "bari", car: "falco", extras: ["seat"], ticket: "ABCD-2345" };
  assert.deepEqual(restore(JSON.stringify(trip), TODAY), trip);
});

