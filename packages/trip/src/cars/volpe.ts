import type { Car } from "./shape.ts";

export const volpe: Car = {
  id: "volpe",
  name: "Volpe",
  kind: "Saloon",
  seats: 5,
  bags: 3,
  range: 560,
  power: "Electric",
  rate: 6400,
  paint: "#d9dde0",
  shape: {
    length: 4.8,
    width: 1.86,
    belt: 0.93,
    roof: 1.42,
    wheel: 0.35,
    clearance: 0.15,
    windscreen: [0.27, 0.43],
    rear: [0.68, 0.87],
  },
};
