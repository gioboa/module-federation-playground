import type { Car } from "./shape.ts";

export const bisonte: Car = {
  id: "bisonte",
  name: "Bisonte",
  kind: "Camper",
  seats: 4,
  bags: 6,
  range: 700,
  power: "Petrol",
  rate: 11900,
  paint: "#efe7d6",
  shape: {
    length: 5.6,
    width: 2.05,
    belt: 1.12,
    roof: 2.35,
    wheel: 0.36,
    clearance: 0.2,
    windscreen: [0.1, 0.2],
    rear: [0.97, 0.985],
  },
};
