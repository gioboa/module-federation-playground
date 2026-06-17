import assert from "node:assert/strict";
import test from "node:test";
import { dispatch } from "../src/dispatch.ts";
import { KINDS, type KindId } from "../src/kinds.ts";
import { PLACES } from "../src/places.ts";
import { fresh } from "../src/restore.ts";
import { approach, journey, nextChange, phaseAt, waitFor } from "../src/timeline.ts";
import type { Ride } from "../src/types.ts";

const NOW = 1_800_000_000_000;
const planned: Ride = { ...fresh(), dropoff: PLACES[9].junction };

test("a ride moves on by itself, except when it waits for the passenger", () => {
  assert.equal(phaseAt(fresh(), NOW), "planning");
  assert.equal(phaseAt(planned, NOW), "choosing");
  const ride: Ride = { ...planned, trip: dispatch(planned, NOW) };
  assert.equal(phaseAt(ride, NOW), "searching");
  const matched = nextChange(ride, NOW)!;
  assert.equal(phaseAt(ride, matched), "arriving");
  const arrived = nextChange(ride, matched)!;
  assert.equal(phaseAt(ride, arrived), "waiting");
  assert.equal(nextChange(ride, arrived), undefined);

  const boarded: Ride = { ...ride, trip: { ...ride.trip!, boardedAt: arrived + 1000 } };
  assert.equal(phaseAt(boarded, arrived + 1000), "riding");
  assert.equal(phaseAt(boarded, journey(boarded, boarded.trip!)!.end), "done");
});

test("the driver takes about as long as promised", () => {
  for (const { junction: pickup } of PLACES) {
    for (const kind of Object.keys(KINDS) as KindId[]) {
      const ride = { ...planned, pickup, kind };
      // 0.99 picks the worst match that dispatch would accept.
      const { path } = approach(ride, dispatch(ride, NOW, () => 0.99));
      assert.ok(Math.abs(path.minutes - waitFor(kind)) < 1.5, `${kind}: ${path.minutes}`);
    }
  }
});
