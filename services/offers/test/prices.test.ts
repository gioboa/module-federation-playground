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

test("the discount grows with the stalls, not with the items", () => {
  assert.equal(bill(from("a", "a", "a")).percent, 0);
  assert.equal(bill(from("a", "b", "c")).percent, 5);
  assert.equal(bill(from("a", "b", "c", "d")).percent, 10);
  assert.equal(bill(from("a", "b", "c", "d", "e", "f")).percent, 15);
});

test("the bill adds up", () => {
  const { subtotal, discount, total } = bill([...from("a", "b"), { stall: "c", price: 333, quantity: 3 }]);
  assert.equal(subtotal, 2999);
  assert.equal(discount, 150);
  assert.equal(total, 2849);
});

test("the bill says how far the next discount is", () => {
  assert.deepEqual(bill(from("a")).next, { missing: 2, percent: 5 });
  assert.deepEqual(bill(from("a", "b", "c")).next, { missing: 1, percent: 10 });
  assert.equal(bill(from("a", "b", "c", "d", "e")).next, undefined);
  assert.equal(bill([]).next, undefined);
});
