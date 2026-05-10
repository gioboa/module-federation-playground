import type { StationId } from "./types.ts";

export interface Leg {
  road: string;
  a: StationId;
  b: StationId;
  /** Approximate length by road. */
  km: number;
}

export const LEGS: Leg[] = [
  { road: "A4", a: "torino", b: "milano", km: 140 },
  { road: "A4", a: "milano", b: "verona", km: 160 },
  { road: "A4", a: "verona", b: "venezia", km: 120 },
  { road: "A21", a: "torino", b: "genova", km: 170 },
  { road: "A7", a: "milano", b: "genova", km: 145 },
  { road: "A1", a: "milano", b: "bologna", km: 215 },
  { road: "A22", a: "verona", b: "bologna", km: 145 },
  { road: "A13", a: "venezia", b: "bologna", km: 155 },
  { road: "A12", a: "genova", b: "firenze", km: 230 },
  { road: "A1", a: "bologna", b: "firenze", km: 105 },
  { road: "A14", a: "bologna", b: "ancona", km: 215 },
  { road: "A1", a: "firenze", b: "roma", km: 275 },
  { road: "A24", a: "ancona", b: "roma", km: 300 },
  { road: "A1", a: "roma", b: "napoli", km: 225 },
  { road: "A14", a: "ancona", b: "bari", km: 465 },
  { road: "A16", a: "napoli", b: "bari", km: 265 },
];

export interface Route {
  legs: Leg[];
  stops: StationId[];
  km: number;
}

/** Shortest path between two stations (Dijkstra). */
export function findRoute(from: StationId, to: StationId): Route {
  const best = new Map<StationId, Route>([[from, { legs: [], stops: [from], km: 0 }]]);
  const open = new Set<StationId>([from]);
  while (open.size) {
    const at = [...open].reduce((a, b) => (best.get(b)!.km < best.get(a)!.km ? b : a));
    const here = best.get(at)!;
    if (at === to) return here;
    open.delete(at);
    for (const leg of LEGS) {
      const next = leg.a === at ? leg.b : leg.b === at ? leg.a : undefined;
      if (!next) continue;
      const km = here.km + leg.km;
      if (km >= (best.get(next)?.km ?? Infinity)) continue;
      best.set(next, { legs: [...here.legs, leg], stops: [...here.stops, next], km });
      open.add(next);
    }
  }
  throw new Error(`No route from ${from} to ${to}`);
}
