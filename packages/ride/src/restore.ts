import { isJunction } from "./city.ts";
import { DRIVERS } from "./drivers.ts";
import { isKind } from "./kinds.ts";
import { PLACES } from "./places.ts";
import type { Ride, Trip } from "./types.ts";

export const TIPS = [0, 100, 200, 500];

export const fresh = (): Ride => ({ pickup: PLACES[0].junction, dropoff: null, kind: "piccolo", trip: null });

/** Reads a saved ride. Invalid values fall back, and a broken trip is dropped. */
export function restore(text: string | null, now: number): Ride {
  const ride = fresh();
  let saved: Partial<Record<keyof Ride, unknown>>;
  try {
    saved = JSON.parse(text ?? "null") ?? {};
  } catch {
    return ride;
  }
  if (isJunction(saved.pickup)) ride.pickup = saved.pickup;
  if (isJunction(saved.dropoff) && saved.dropoff !== ride.pickup) ride.dropoff = saved.dropoff;
  if (isKind(saved.kind)) ride.kind = saved.kind;
  if (ride.dropoff !== null) ride.trip = restoreTrip(saved.trip, now);
  return ride;
}

const isTime = (value: unknown, now: number): value is number =>
  Number.isFinite(value) && (value as number) > 0 && (value as number) <= now;

function restoreTrip(value: unknown, now: number): Trip | null {
  if (!value || typeof value !== "object") return null;
  const { driver, from, pin, requestedAt, boardedAt, stars, tip } = value as Record<keyof Trip, unknown>;
  const valid =
    Number.isInteger(driver) && DRIVERS[driver as number] !== undefined &&
    isJunction(from) &&
    typeof pin === "string" && /^\d{4}$/.test(pin) &&
    isTime(requestedAt, now) &&
    (boardedAt === null || (isTime(boardedAt, now) && boardedAt >= requestedAt));
  if (!valid) return null;
  return {
    driver: driver as number,
    from,
    pin,
    requestedAt,
    boardedAt: boardedAt as number | null,
    stars: [1, 2, 3, 4, 5].includes(stars as number) ? (stars as number) : 0,
    tip: TIPS.includes(tip as number) ? (tip as number) : 0,
  };
}
