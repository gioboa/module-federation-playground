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

