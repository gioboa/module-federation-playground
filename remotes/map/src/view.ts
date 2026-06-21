import { approach, findPath, driverOf, journey, ride } from "@passaggio/ride";

interface Car {
  path: number[];
  start: number;
  end: number;
  paint: string;
}

/** What the map draws for the current phase. Elm works out where the car is. */
export function view() {
  const current = ride.get();
  const { pickup, dropoff, trip } = current;
  const phase = ride.phase();
  const planned = dropoff === null ? [] : findPath(pickup, dropoff).junctions;
  let route = planned;
  let car: Car | null = null;
  if (trip && phase !== "searching") {
    const leg = journey(current, trip) ?? approach(current, trip);
    route = leg.path.junctions;
    car = { path: route, start: leg.start, end: leg.end, paint: driverOf(trip).paint };
  }
  return { pickup, dropoff, route, car, searching: phase === "searching", editable: !trip };
}
