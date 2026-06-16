import assert from "node:assert/strict";
import test from "node:test";
import { JUNCTIONS, riverAt, STREETS, junction } from "../src/city.ts";
import { pathsFrom } from "../src/path.ts";
import { PLACES } from "../src/places.ts";

test("every junction can be reached from every place", () => {
  for (const place of PLACES) assert.equal(pathsFrom(place.junction).size, JUNCTIONS.length, place.name);
});

test("only the three bridges cross the river", () => {
  const side = (id: number) => junction(id).x < riverAt(junction(id).y);
  assert.equal(STREETS.filter(({ a, b }) => side(a) !== side(b)).length, 3);
});
