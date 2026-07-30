export interface Flower {
  name: string;
  price: number;
  /** Drawn around 0,0. */
  head: string;
}

const petals = (count: number, shape: string) =>
  Array.from({ length: count }, (_, i) => `<g transform="rotate(${(360 / count) * i})">${shape}</g>`).join("");

export const FLOWERS: readonly Flower[] = [
  { name: "Poppy", price: 180, head: petals(4, `<ellipse cy="-13" rx="14" ry="13" fill="#e23b2e"/>`) + `<circle r="7" fill="#2d2230"/>` },
  { name: "Daisy", price: 120, head: petals(12, `<ellipse cy="-15" rx="4" ry="10" fill="#fff"/>`) + `<circle r="8" fill="#f6b91d"/>` },
  { name: "Cornflower", price: 150, head: petals(9, `<path d="M0 0l-6-22 6 5 6-5z" fill="#3f64d6"/>`) + `<circle r="6" fill="#26378a"/>` },
  { name: "Sunflower", price: 320, head: petals(16, `<path d="M0-10q-7-10 0-21q7 11 0 21z" fill="#f8b518"/>`) + `<circle r="13" fill="#5b3516"/>` },
  { name: "Lavender", price: 100, head: [0, 1, 2, 3, 4].map((i) => `<ellipse cx="${i % 2 ? 4 : -4}" cy="${12 - i * 8}" rx="6" ry="5" fill="#8d6fd1"/>`).join("") },
];

export const MOST = 15;
const WRAPPING = 250;

/** Counts per flower, in the order they were first picked. */
export type Bunch = readonly number[];

export const price = (bunch: Bunch) => WRAPPING + bunch.reduce((sum, flower) => sum + FLOWERS[flower].price, 0);

/** "3 poppies" is grammar we can avoid: "Poppy × 3". */
export function describe(bunch: Bunch) {
  return FLOWERS.map(({ name }, i) => ({ name, count: bunch.filter((flower) => flower === i).length }))
    .filter(({ count }) => count > 0)
    .map(({ name, count }) => `${name} × ${count}`)
    .join(", ");
}
