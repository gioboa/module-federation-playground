import assert from "node:assert/strict";
import test from "node:test";
import { quote, RULES, type Fare } from "../src/quote.ts";
import { demandAt } from "../src/rules/demand.ts";

const at = (day: number, hour: number) => new Date(2027, 0, day, hour).getTime();
// 13 January 2027 is a Wednesday, the 16th a Saturday.
const fare: Fare = { kind: "elettrico", km: 5, minutes: 12, at: at(13, 12) };

test("adds pickup, distance and time", () => {
  const { lines, total } = quote(fare);
  assert.deepEqual(lines.map((line) => line.amount), [350, 650, 300]);
  assert.equal(total, 1300);
});

test("short rides pay the minimum", () => {
  assert.equal(quote({ ...fare, kind: "piccolo", km: 0.4, minutes: 1 }).total, 500);
});

test("knows the busy hours", () => {
  assert.deepEqual([at(13, 8), at(13, 12), at(13, 18), at(13, 23), at(16, 8)].map(demandAt), [0.25, 0, 0.25, 0.4, 0]);
  assert.equal(quote({ ...fare, at: at(13, 18) }).total, 1625);
});

test("the next release ignores busy hours and rewards electric rides", () => {
  assert.equal(quote({ ...fare, at: at(13, 18) }, RULES.canary).total, 1040);
});
