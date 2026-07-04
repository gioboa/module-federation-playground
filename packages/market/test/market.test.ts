import assert from "node:assert/strict";
import { test } from "node:test";
import { createBasket, restore } from "../src/basket.ts";
import { CLOSES, createClock, formatTime, OPENS } from "../src/clock.ts";
import { picture } from "../src/picture.ts";
import { readSign, writeSign } from "../src/sign.ts";

const pear = { id: "pear", stall: "Frutta", title: "Pear", detail: "1 kg", price: 250, picture: "data:," };

test("adding the same goods twice adds up", () => {
  const basket = createBasket();
  basket.add(pear);
  basket.add(pear, 2);
  assert.equal(basket.items().length, 1);
  assert.equal(basket.count(), 3);
});

test("a quantity of zero takes the item out", () => {
  const basket = createBasket();
  basket.add(pear);
  basket.setQuantity("pear", 0);
  assert.deepEqual(basket.items(), []);
});

test("listeners hear about changes until they leave", () => {
  const basket = createBasket();
  let calls = 0;
  const leave = basket.subscribe(() => calls++);
  basket.add(pear);
  leave();
  basket.clear();
  assert.equal(calls, 1);
});

test("a damaged basket keeps the items that make sense", () => {
  const good = { ...pear, quantity: 1 };
  assert.deepEqual(restore([good, null, 3, { ...good, price: -1 }, { ...good, quantity: 0.5 }, { id: "x" }]), [good]);
  assert.deepEqual(restore("nonsense"), []);
});

test("the clock stays within market hours", () => {
  const clock = createClock();
  clock.set(0);
  assert.equal(clock.now(), OPENS);
  clock.set(99_999);
  assert.equal(clock.now(), CLOSES);
  assert.equal(formatTime(9 * 60 + 5), "9:05");
});

test("a sign survives the trip through a manifest", () => {
  const sign = { title: "Terra", trade: "Vases", color: "#c2512f", ink: "#6d2413", overhead: undefined };
  assert.deepEqual(readSign(writeSign(sign)({ stats: { id: "terra" } })), sign);
});

test("a manifest without a proper sign is not a stall", () => {
  assert.equal(readSign(null), undefined);
  assert.equal(readSign({ id: "someone" }), undefined);
  assert.equal(readSign({ stall: { title: "Bad", color: "red;}", ink: "#000000" } }), undefined);
});

test("pictures are images, not markup", () => {
  assert.match(picture("<svg viewBox='0 0 1 1'></svg>"), /^data:image\/svg\+xml,%3Csvg%20xmlns/);
});
