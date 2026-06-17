import { DRIVERS } from "./drivers.ts";
import { KINDS } from "./kinds.ts";
import { findPath, type Path } from "./path.ts";
import type { Ride, Trip } from "./types.ts";

/** How long a simulated minute lasts. */
export const MINUTE = 2000;
export const SEARCH = 3000;

export type Phase = "planning" | "choosing" | "searching" | "arriving" | "waiting" | "riding" | "done";

export interface Leg {
  path: Path;
  start: number;
  end: number;
}

const drive = (path: Path, start: number): Leg => ({ path, start, end: start + path.minutes * MINUTE });

/** The driver's way to the pickup. */
export const approach = (ride: Ride, trip: Trip) =>
  drive(findPath(trip.from, ride.pickup), trip.requestedAt + SEARCH);

/** The way to the destination, once the passenger is on board. */
export const journey = (ride: Ride, trip: Trip) =>
  trip.boardedAt === null ? undefined : drive(findPath(ride.pickup, ride.dropoff!), trip.boardedAt);

/**
 * The phase is worked out from timestamps and never stored, so a page that was
 * closed or reloaded picks the ride up where it should be by now.
 */
export function phaseAt(ride: Ride, now: number): Phase {
  const { trip } = ride;
  if (!trip) return ride.dropoff === null ? "planning" : "choosing";
  if (now < trip.requestedAt + SEARCH) return "searching";
  if (now < approach(ride, trip).end) return "arriving";
  const leg = journey(ride, trip);
  if (!leg) return "waiting";
  return now < leg.end ? "riding" : "done";
}

/** When the phase changes by itself, or undefined if it waits for the passenger. */
export function nextChange(ride: Ride, now: number) {
  const { trip } = ride;
  if (!trip) return;
  return [trip.requestedAt + SEARCH, approach(ride, trip).end, journey(ride, trip)?.end].find(
    (time) => time !== undefined && time > now,
  );
}

/** Whole simulated minutes left on a leg. */
export const minutesLeft = (leg: Leg, now: number) => Math.max(1, Math.ceil((leg.end - now) / MINUTE));

/** Minutes until a car of this kind could be at the pickup. */
export const waitFor = (kind: keyof typeof KINDS) => 3 + KINDS[kind].wait;

export const driverOf = (trip: Trip) => DRIVERS[trip.driver];
