import { DRIVERS } from "./drivers.ts";
import { pathsFrom } from "./path.ts";
import { waitFor } from "./timeline.ts";
import type { Ride, Trip } from "./types.ts";

const pick = (count: number, random: () => number) => Math.floor(random() * count);

/** Matches a ride with a driver about as far away as the wait that was shown. */
export function dispatch({ pickup, kind }: Ride, now: number, random: () => number = Math.random): Trip {
  const wait = waitFor(kind);
  const nearby = [...pathsFrom(pickup)]
    .filter(([junction]) => junction !== pickup)
    .sort(([, a], [, b]) => Math.abs(a.minutes - wait) - Math.abs(b.minutes - wait))
    .slice(0, 4);
  return {
    driver: pick(DRIVERS.length, random),
    from: nearby[pick(nearby.length, random)][0],
    pin: String(1000 + pick(9000, random)),
    requestedAt: now,
    boardedAt: null,
    stars: 0,
    tip: 0,
  };
}
