import { junction, STREETS, type Street } from "./city.ts";
import { PLACES, placeAt } from "./places.ts";

const SPEED = { street: 24, avenue: 45 };

export interface Path {
  junctions: number[];
  km: number;
  minutes: number;
}

const minutesOn = ({ km, avenue }: Street) => (km / (avenue ? SPEED.avenue : SPEED.street)) * 60;

const exits = new Map<number, { to: number; street: Street }[]>();
for (const street of STREETS) {
  for (const [from, to] of [[street.a, street.b], [street.b, street.a]]) {
    exits.set(from, [...(exits.get(from) ?? []), { to, street }]);
  }
}

/** Fastest path from one junction to all others (Dijkstra). */
export function pathsFrom(from: number): Map<number, Path> {
  const best = new Map<number, Path>([[from, { junctions: [from], km: 0, minutes: 0 }]]);
  const open = new Set([from]);
  while (open.size) {
    const at = [...open].reduce((a, b) => (best.get(b)!.minutes < best.get(a)!.minutes ? b : a));
    const here = best.get(at)!;
    open.delete(at);
    for (const { to, street } of exits.get(at) ?? []) {
      const minutes = here.minutes + minutesOn(street);
      if (minutes >= (best.get(to)?.minutes ?? Infinity)) continue;
      best.set(to, { junctions: [...here.junctions, to], km: here.km + street.km, minutes });
      open.add(to);
    }
  }
  return best;
}

const cache = new Map<string, Path>();

export function findPath(from: number, to: number): Path {
  const key = `${from}>${to}`;
  let path = cache.get(key);
  if (!path) {
    path = pathsFrom(from).get(to);
    if (!path) throw new Error(`No way from ${from} to ${to}`);
    cache.set(key, path);
  }
  return path;
}

/** "Stadio", or "Near Stadio" for a junction picked on the map. */
export function describe(id: number) {
  const place = placeAt(id);
  if (place) return place.name;
  const { x, y } = junction(id);
  const distance = (other: number) => Math.hypot(junction(other).x - x, junction(other).y - y);
  const nearest = PLACES.reduce((a, b) => (distance(b.junction) < distance(a.junction) ? b : a));
  return `Near ${nearest.name}`;
}
