export interface Fruit {
  name: string;
  /** Cents per kilo, in the morning. */
  kilo: number;
  /** Weight of one, in grams. */
  grams: number;
  /** Inside a 48 by 48 box. */
  svg: string;
}

const leaf = `<path d="M24 11c2-7 9-8 13-6-2 6-8 8-13 6z" fill="#4b9b46"/>`;
const stem = `<path d="M24 14c0-4 1-7 3-9" fill="none" stroke="#6b4423" stroke-width="2.5" stroke-linecap="round"/>`;

export const FRUIT: readonly Fruit[] = [
  {
    name: "Lemons", kilo: 280, grams: 120,
    svg: `<path d="M5 26c3-1 4-12 17-13s17 8 21 12c-3 3-6 14-19 14S8 29 5 26z" fill="#f7d12f"/><path d="M14 22c2-4 6-5 9-5" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/>`,
  },
  {
    name: "Tomatoes", kilo: 340, grams: 150,
    svg: `<ellipse cx="24" cy="28" rx="18" ry="15.5" fill="#e0392b"/><path d="M24 15l-9-1 6 4-3 5 6-4 6 4-3-5 6-4z" fill="#3c7f38"/>`,
  },
  {
    name: "Figs", kilo: 650, grams: 50,
    svg: `<path d="M24 6c1 9 14 13 14 24a14 13 0 0 1-28 0C10 19 23 15 24 6z" fill="#6d3b7d"/><path d="M18 26c-1 4 0 8 2 11M30 26c1 4 0 8-2 11" fill="none" stroke="#a274b0" stroke-width="2" stroke-linecap="round"/>`,
  },
  {
    name: "Pears", kilo: 320, grams: 180,
    svg: `${stem}<path d="M24 11c7 0 7 8 9 13s6 7 6 11c0 7-8 9-15 9S9 42 9 35c0-4 4-6 6-11s2-13 9-13z" fill="#b9cc3f"/>${leaf}`,
  },
  {
    name: "Peaches", kilo: 390, grams: 160,
    svg: `<circle cx="24" cy="27" r="17" fill="#f79a56"/><path d="M24 10c6 6 7 24 0 34 12 1 17-9 17-17S34 10 24 10z" fill="#ec6a50"/>${leaf}`,
  },
  {
    name: "Aubergines", kilo: 260, grams: 300,
    svg: `<path d="M33 13c8 5 5 15-3 22S9 45 6 38s5-10 11-15 8-15 16-10z" fill="#3f2456"/><path d="M29 11c4-1 8 2 9 7-4 0-6-1-9 1-1-3-2-5 0-8z" fill="#4b9b46"/><path d="M36 13l5-7" stroke="#3c7f38" stroke-width="4" stroke-linecap="round"/>`,
  },
];

/** The most the scale can take. */
export const MOST = 3000;

export const kilos = (grams: number) => `${(grams / 1000).toFixed(2)} kg`;
