import type { Car } from "./shape.ts";

export const tasso: Car = {
  id: "tasso",
  name: "Tasso",
  kind: "Estate",
  seats: 5,
  bags: 5,
  range: 820,
  power: "Hybrid",
  rate: 5200,
  paint: "#2f5d4a",
  shape: {
    length: 4.75,
    width: 1.84,
    belt: 0.96,
    roof: 1.48,
    wheel: 0.34,
    clearance: 0.16,
    windscreen: [0.27, 0.41],
    rear: [0.88, 0.98],
  },
};
