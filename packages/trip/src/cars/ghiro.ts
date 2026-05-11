import type { Car } from "./shape.ts";

export const ghiro: Car = {
  id: "ghiro",
  name: "Ghiro",
  kind: "City car",
  seats: 4,
  bags: 1,
  range: 260,
  power: "Electric",
  rate: 2900,
  paint: "#f2c230",
  shape: {
    length: 3.4,
    width: 1.62,
    belt: 0.92,
    roof: 1.52,
    wheel: 0.29,
    clearance: 0.17,
    windscreen: [0.2, 0.36],
    rear: [0.86, 0.97],
  },
};
