import { ease, font, HEIGHT, pulse, scope, span, type Titles, WIDTH } from "@controcampo/projector";
import bodoni from "@fontsource-variable/bodoni-moda/files/bodoni-moda-latin-wght-normal.woff2?url";

const SAND = "#f4b13d";
const DUSK = "#2a1a4a";
const SUN = "#fff6e0";
const FAMILY = "Meridiana Bodoni";

/** The foot of the pointer, and where its shadow starts and ends its day. */
const FOOT = { x: WIDTH / 2, y: 760 };
const DAWN = Math.PI * 1.06;
const EVENING = Math.PI * 1.94;

const HOURS = [
  { at: 0.2, role: "un film di", name: "Livia Morandi" },
  { at: 0.5, role: "con", name: "Ilde Arrighi" },
  { at: 0.8, role: "fotografia", name: "Carlo Venier" },
];

export const titles: Titles = {
  seconds: 24,
  prepare: () => font(FAMILY, bodoni, "400 900"),
  print(canvas) {
    return { draw: (seconds) => draw(canvas, seconds), dispose() {} };
  },
};

function draw(canvas: HTMLCanvasElement, time: number) {
  const pen = scope(canvas, SAND);
  const day = ease.both(span(time, 0.5, 15.5)) * 0.9 + span(time, 0.5, 15.5) * 0.1;
  const angle = DAWN + (EVENING - DAWN) * day;
  const night = ease.both(span(time, 14.6, 17.6));

  dial(pen, time, angle);
  shadow(pen, angle, day, night);
  credits(pen, day, night);
  pointer(pen, time, night);
  if (night > 0) sunset(pen, time, night);
}
