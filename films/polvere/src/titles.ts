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
