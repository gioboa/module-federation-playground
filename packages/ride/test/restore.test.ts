import assert from "node:assert/strict";
import test from "node:test";
import { dispatch } from "../src/dispatch.ts";
import { PLACES } from "../src/places.ts";
import { fresh, restore } from "../src/restore.ts";
import type { Ride } from "../src/types.ts";

const NOW = 1_800_000_000_000;
const planned: Ride = { ...fresh(), dropoff: PLACES[4].junction, kind: "grande" };
const requested: Ride = { ...planned, trip: dispatch(planned, NOW) };

test("round-trips a ride in progress", () => {
  assert.deepEqual(restore(JSON.stringify(requested), NOW + 5000), requested);
});

test("survives text that is not a ride", () => {
  for (const text of [null, "", "{", "null", "7", "[]"]) assert.deepEqual(restore(text, NOW), fresh());
});

test("drops a trip that cannot have happened", () => {
  const broken = [{ driver: 99 }, { driver: "0" }, { from: -1 }, { pin: "<b>" }, { requestedAt: NOW + 1e6 }, { boardedAt: 5 }];
  for (const change of broken) {
    const text = JSON.stringify({ ...requested, trip: { ...requested.trip, ...change } });
    assert.deepEqual(restore(text, NOW), planned, JSON.stringify(change));
  }
});

test("rejects junctions inside the park and inherited names", () => {
  const ride = restore('{"pickup":68,"dropoff":-4,"kind":"constructor"}', NOW);
  assert.deepEqual(ride, fresh());
});
