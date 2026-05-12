import type { Car } from "./shape.ts";

export const lince: Car = {
  id: "lince",
  name: "Lince",
  kind: "Roadster",
  seats: 2,
  bags: 1,
  range: 590,
  power: "Petrol",
  rate: 9800,
  paint: "#e4572e",
  shape: {
    length: 4.0,
    width: 1.76,
    belt: 0.86,
    roof: 1.2,
    wheel: 0.33,
    clearance: 0.13,
    windscreen: [0.36, 0.48],
    rear: [0.6, 0.66],
    open: true,
  },
};
