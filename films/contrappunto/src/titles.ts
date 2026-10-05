import { ease, font, HEIGHT, pulse, scope, span, type Titles, WIDTH } from "@controcampo/projector";
import anton from "@fontsource/anton/files/anton-latin-400-normal.woff2";

const BLUE = "#2540d8";
const WHITE = "#f7f8ff";
const INK = "#0d1240";
const FAMILY = "Contrappunto Anton";

const NAME = "CONTRAPPUNTO";
const BARS = NAME.length;
const WIDE = WIDTH / BARS;
/** Seconds between two chords. */
const BEAT = 1.25;

/** How far each bar reaches, chord by chord. The upper voice comes from above, the lower from below. */
const UPPER = [
  [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  [0.8, 0, 0.55, 0, 0.3, 0, 0, 0, 0, 0, 0, 0],
  [0.45, 0, 0.8, 0, 0.6, 0, 0.35, 0, 0, 0, 0, 0],
  [0.2, 0, 0.35, 0, 0.75, 0, 0.6, 0, 0.45, 0, 0.3, 0],
  [0, 0, 0, 0, 0.3, 0, 0.8, 0, 0.62, 0, 0.44, 0],
  [0.62, 0, 0.44, 0, 0.26, 0, 0, 0, 0.3, 0, 0.8, 0],
  [0.3, 0, 0.3, 0, 0.3, 0, 0.3, 0, 0.3, 0, 0.3, 0],
  [0.7, 0, 0.6, 0, 0.5, 0, 0.5, 0, 0.6, 0, 0.7, 0],
  [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
];
const LOWER = [
  [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  [0, 0, 0, 0, 0, 0, 0, 0.3, 0, 0.55, 0, 0.8],
  [0, 0.3, 0, 0.18, 0, 0, 0, 0, 0, 0.8, 0, 0.5],
  [0, 0.62, 0, 0.45, 0, 0.18, 0, 0.18, 0, 0.3, 0, 0.55],
  [0, 0.8, 0, 0.62, 0, 0.44, 0, 0.12, 0, 0, 0, 0.3],
  [0, 0.3, 0, 0.45, 0, 0.6, 0, 0.75, 0, 0.45, 0, 0.12],
  [0, 0.62, 0, 0.62, 0, 0.62, 0, 0.62, 0, 0.62, 0, 0.62],
  [0, 0.2, 0, 0.3, 0, 0.4, 0, 0.4, 0, 0.3, 0, 0.2],
  [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
];
