import { ease, font, HEIGHT, noise, pulse, random, scope, span, type Titles, WIDTH } from "@controcampo/projector";
import jost from "@fontsource-variable/jost/files/jost-latin-wght-normal.woff2?url";

const DARK = "#1b1712";
const FAMILY = "Polvere Jost";
const GRAINS = 5200;
const LENS = { x: WIDTH + 120, y: 180 };

interface Grain {
  /** Where it floats in the beam. */
  far: number;
  side: number;
  /** Where it belongs in the name. */
  x: number;
  y: number;
  size: number;
  late: number;
  seed: number;
}

let grains: Grain[] | undefined;

export const titles: Titles = {
  seconds: 24,
  prepare: () => font(FAMILY, jost, "100 900"),
  print(canvas) {
    return { draw: (seconds) => draw(canvas, seconds), dispose() {} };
  },
};

/** Writes the name once, and gives every grain a place in it. */
function settle() {
  const sheet = Object.assign(document.createElement("canvas"), { width: 1195, height: 500 });
  const pen = sheet.getContext("2d", { willReadFrequently: true })!;
  pen.textAlign = "center";
  pen.textBaseline = "middle";
  pen.font = `500 270px "${FAMILY}", sans-serif`;
  pen.letterSpacing = "26px";
  pen.fillText("POLVERE", 610, 262);
  const { data } = pen.getImageData(0, 0, sheet.width, sheet.height);
  const dice = random(9);
  const inside: [number, number][] = [];
  for (let y = 0; y < sheet.height; y += 2) {
    for (let x = 0; x < sheet.width; x += 2) if (data[(y * sheet.width + x) * 4 + 3] > 128) inside.push([x * 2, y * 2]);
  }
  return Array.from({ length: GRAINS }, (): Grain => {
    const [x, y] = inside[Math.floor(dice() * inside.length)] ?? [WIDTH / 2, HEIGHT / 2];
    return { far: dice(), side: dice() * 2 - 1, x: x + dice() * 4, y: y + dice() * 4, size: 1.6 + dice() ** 3 * 6, late: dice(), seed: dice() * 99 };
  });
}
