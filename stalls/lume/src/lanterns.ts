export const FORMS = {
  Moon: { price: 1200, path: "M40 16a26 26 0 1 1 0 52a26 26 0 1 1 0-52z", ribs: [28, 42, 56] },
  Pumpkin: { price: 1500, path: "M26 20h28c22 8 22 36 0 44H26C4 56 4 28 26 20z", ribs: [30, 42, 54] },
  Column: { price: 1400, path: "M24 14h32v58H24z", ribs: [24, 34, 44, 54, 64] },
  Drop: { price: 1700, path: "M34 14h12c4 14 20 22 20 36a26 22 0 0 1-52 0c0-14 16-22 20-36z", ribs: [30, 42, 54, 64] },
} as const;

export type Form = keyof typeof FORMS;

export const PAPERS = {
  Saffron: "#ffb627",
  Coral: "#ff6b57",
  Mint: "#4fc9a0",
  Sky: "#58a9ef",
  Violet: "#a583ea",
} as const;

export type Paper = keyof typeof PAPERS;

export const isForm = (value: unknown): value is Form => typeof value === "string" && Object.hasOwn(FORMS, value);
export const isPaper = (value: unknown): value is Paper => typeof value === "string" && Object.hasOwn(PAPERS, value);
