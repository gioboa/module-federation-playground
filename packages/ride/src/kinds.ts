import { bisonte } from "./cars/bisonte.ts";
import { ghiro } from "./cars/ghiro.ts";
import { lince } from "./cars/lince.ts";
import type { CarShape } from "./cars/shape.ts";
import { volpe } from "./cars/volpe.ts";

export type { CarShape } from "./cars/shape.ts";

export type KindId = "piccolo" | "elettrico" | "grande" | "aperto";

export interface Kind {
  id: KindId;
  name: string;
  detail: string;
  seats: number;
  electric: boolean;
  /** Extra minutes until one is free nearby. */
  wait: number;
  /** Cents: to start, per km and per minute. */
  rates: [start: number, km: number, minute: number];
  shape: CarShape;
}

export const KINDS: Record<KindId, Kind> = {
  piccolo: {
    id: "piccolo", name: "Piccolo", detail: "Small car, small price", seats: 3, electric: false, wait: 0,
    rates: [250, 95, 18], shape: ghiro,
  },
  elettrico: {
    id: "elettrico", name: "Elettrico", detail: "Quiet electric saloon", seats: 4, electric: true, wait: 1,
    rates: [350, 130, 25], shape: volpe,
  },
  grande: {
    id: "grande", name: "Grande", detail: "Van for a group", seats: 6, electric: false, wait: 2,
    rates: [500, 175, 32], shape: bisonte,
  },
  aperto: {
    id: "aperto", name: "Aperto", detail: "Roof down, just you", seats: 1, electric: false, wait: 3,
    rates: [600, 190, 35], shape: lince,
  },
};

export const isKind = (id: unknown): id is KindId => typeof id === "string" && Object.hasOwn(KINDS, id);
