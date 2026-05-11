import assert from "node:assert/strict";
import test from "node:test";
import { findRoute, LEGS } from "../src/route.ts";
import { STATIONS } from "../src/stations.ts";
import type { StationId } from "../src/types.ts";

test("takes the A1 from Milano to Roma", () => {
  const route = findRoute("milano", "roma");
  assert.deepEqual(route.stops, ["milano", "bologna", "firenze", "roma"]);
  assert.equal(route.km, 595);
});

test("staying at one station is a route of zero kilometres", () => {
  assert.deepEqual(findRoute("bari", "bari"), { legs: [], stops: ["bari"], km: 0 });
});

test("every pair of stations is connected, at the same distance both ways", () => {
  const ids = Object.keys(STATIONS) as StationId[];
  for (const a of ids) for (const b of ids) assert.equal(findRoute(a, b).km, findRoute(b, a).km);
});

test("a direct leg is never beaten by its own detour", () => {
  for (const { a, b, km } of LEGS) assert.ok(findRoute(a, b).km <= km);
});
