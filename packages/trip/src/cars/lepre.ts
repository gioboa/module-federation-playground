import type { Car } from "./shape.ts";

export const lepre: Car = {
  id: "lepre",
  name: "Lepre",
  kind: "Hatchback",
  seats: 5,
  bags: 2,
  range: 640,
  power: "Hybrid",
  rate: 3900,
  paint: "#c8321f",
  shape: {
    length: 4.05,
    width: 1.76,
    belt: 0.94,
    roof: 1.46,
    wheel: 0.32,
    clearance: 0.16,
    windscreen: [0.27, 0.44],
    rear: [0.8, 0.95],
  },
};
