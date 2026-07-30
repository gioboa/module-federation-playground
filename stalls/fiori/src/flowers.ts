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

/** Stems fan out from the ribbon. The golden angle keeps the heads apart. */
export function arrange(bunch: Bunch) {
  return bunch.map((flower, i) => {
    const turn = i * 2.39996;
    const reach = Math.sqrt(i / MOST);
    return { flower, x: 150 + Math.cos(turn) * reach * 104, y: 92 + Math.sin(turn) * reach * 62 };
  });
}

/** The whole bouquet in a 300 by 300 box. */
export function drawing(bunch: Bunch) {
  // Back rows first, so the front ones are not covered.
  const placed = arrange(bunch).sort((a, b) => a.y - b.y);
  const stems = placed.map(({ x, y }) => `<path d="M${x.toFixed(1)} ${y.toFixed(1)}Q${((x + 300) / 3).toFixed(1)} 190 150 222L${(150 - (x - 150) * 0.3).toFixed(1)} 292"/>`);
  const heads = placed.map(({ flower, x, y }) => `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(1.15)">${FLOWERS[flower].head}</g>`);
  return (
    `<g fill="none" stroke="#4d8a45" stroke-width="4" stroke-linecap="round">${stems.join("")}</g>${heads.join("")}` +
    (bunch.length ? `<path d="M96 168l54 34 54-34-30 106h-48z" fill="#f6d9e6"/><path d="M126 218h48v12h-48z" fill="#711d45"/>` : "")
  );
}
