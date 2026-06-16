import assert from "node:assert/strict";
import test from "node:test";
import { STREETS } from "../src/city.ts";
import { describe, findPath } from "../src/path.ts";
import { PLACES } from "../src/places.ts";

const [station, , , , , , , , , airport] = PLACES.map((place) => place.junction);

test("a path follows streets from end to end", () => {
  const { junctions, km } = findPath(station, airport);
  assert.equal(junctions[0], station);
  assert.equal(junctions.at(-1), airport);
  let sum = 0;
  for (let i = 1; i < junctions.length; i++) {
    const [a, b] = [junctions[i - 1], junctions[i]].sort((a, b) => a - b);
    const street = STREETS.find((street) => street.a === a && street.b === b);
    assert.ok(street, `${a} to ${b}`);
    sum += street.km;
  }
  assert.ok(Math.abs(sum - km) < 1e-9);
});

test("the way back takes as long", () => {
  assert.ok(Math.abs(findPath(station, airport).minutes - findPath(airport, station).minutes) < 1e-9);
});

test("names a junction after the nearest place", () => {
  assert.equal(describe(airport), "Aeroporto");
  assert.equal(describe(airport - 1), "Near Aeroporto");
});
