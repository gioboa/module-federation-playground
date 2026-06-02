export const EXITS = [
  { id: "route", label: "Route", remote: "map/mount" },
  { id: "car", label: "Car", remote: "garage/Showroom" },
  { id: "dates", label: "Dates", remote: "booking/mount" },
  { id: "key", label: "Key", remote: "casello_key/mount" },
] as const;

export type Exit = (typeof EXITS)[number];

export const exitFor = (hash: string): Exit =>
  EXITS.find(({ id }) => id === hash.slice(1)) ?? EXITS[0];
