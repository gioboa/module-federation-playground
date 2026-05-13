import { bisonte } from "./cars/bisonte.ts";
import { cervo } from "./cars/cervo.ts";
import { falco } from "./cars/falco.ts";
import { ghiro } from "./cars/ghiro.ts";
import { lepre } from "./cars/lepre.ts";
import { lince } from "./cars/lince.ts";
import { tasso } from "./cars/tasso.ts";
import { volpe } from "./cars/volpe.ts";
import type { Car } from "./cars/shape.ts";
import type { CarId } from "./types.ts";

export type { Car, CarShape } from "./cars/shape.ts";

export const FLEET: Record<CarId, Car> = {
  ghiro, lepre, tasso, volpe, cervo, lince, bisonte, falco,
};

export const PAINTS = {
  Sole: "#f2c230",
  Corallo: "#e4572e",
  Rosso: "#c8321f",
  Bosco: "#2f5d4a",
  Lago: "#1f4e9c",
  Notte: "#23272b",
  Sabbia: "#efe7d6",
  Argento: "#d9dde0",
} as const;

export const isCar = (id: unknown): id is CarId =>
  typeof id === "string" && Object.hasOwn(FLEET, id);

export const isPaint = (value: unknown): value is string =>
  Object.values(PAINTS).includes(value as never);
