import assert from "node:assert/strict";
import test from "node:test";
import { addDays, isDay } from "../src/dates.ts";

test("crosses months, years and daylight saving", () => {
  assert.equal(addDays("2026-12-29", 3), "2027-01-01");
  assert.equal(addDays("2027-03-27", 2), "2027-03-29");
});

