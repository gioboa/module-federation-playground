import assert from "node:assert/strict";
import { test } from "node:test";
import { bill, freshPrice } from "../src/prices.ts";

const from = (...stalls: string[]) => stalls.map((stall) => ({ stall, price: 1000, quantity: 1 }));

test("fresh goods cost the same all morning", () => {
  assert.equal(freshPrice(400, 7 * 60), 400);
  assert.equal(freshPrice(400, 12 * 60), 400);
});

test("fresh goods drop to half by closing time", () => {
  assert.equal(freshPrice(400, 13 * 60), 300);
  assert.equal(freshPrice(400, 14 * 60), 200);
});
