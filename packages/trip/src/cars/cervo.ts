import type { Car } from "./shape.ts";

export const cervo: Car = {
  id: "cervo",
  name: "Cervo",
  kind: "SUV",
  seats: 5,
  bags: 4,
  range: 510,
  power: "Electric",
  rate: 7200,
  paint: "#1f4e9c",
  shape: {
    length: 4.6,
    width: 1.92,
    belt: 1.1,
    roof: 1.68,
    wheel: 0.38,
    clearance: 0.23,
    windscreen: [0.26, 0.4],
    rear: [0.82, 0.96],
  },
};
