import { ease, font, HEIGHT, pulse, scope, span, type Titles, WIDTH } from "@controcampo/projector";
import barlow from "@fontsource/barlow-condensed/files/barlow-condensed-latin-600-normal.woff2?url";
import { along, route } from "./route.ts";

const PAPER = "#f4f5f2";
const RED = "#d81e2c";
const INK = "#16181d";
const FAMILY = "Linea Barlow";

/** Stations are credits. The side says where the words go. */
const STATIONS = [
  { at: 0.05, side: "top", role: "", name: "Capolinea" },
  { at: 0.19, side: "right", role: "un film di", name: "Tommaso Greco" },
  { at: 0.36, side: "left", role: "con", name: "Dario Lenzi" },
  { at: 0.52, side: "bottom", role: "montaggio", name: "Ines Corvi" },
  { at: 0.7, side: "right", role: "musica", name: "Trio Scambio" },
  { at: 0.9, side: "bottom", role: "scritto con", name: "Marta Oriani" },
] as const;

/** Other lines of the network: x or y, and whether they run upright. */
const OTHERS = [
  [28, true], [55, true], [98, true], [-22, true], [38, false], [92, false], [132, false], [-8, false],
] as const;

export const titles: Titles = {
  seconds: 24,
  prepare: () => font(FAMILY, barlow, "600"),
  print(canvas) {
    return { draw: (seconds) => draw(canvas, seconds), dispose() {} };
  },
};
