import type { Car } from "./shape.ts";

export const falco: Car = {
  id: "falco",
  name: "Falco",
  kind: "Grand tourer",
  seats: 2,
  bags: 2,
  range: 480,
  power: "Electric",
  rate: 18900,
  paint: "#23272b",
  shape: {
    length: 4.55,
    width: 1.94,
    belt: 0.84,
    roof: 1.24,
    wheel: 0.37,
    clearance: 0.12,
    windscreen: [0.32, 0.5],
    rear: [0.64, 0.92],
  },
};
