import { ease, font, type Print, pulse, span, type Titles } from "@controcampo/projector";
import michroma from "@fontsource/michroma/files/michroma-latin-400-normal.woff2?url";
import fragment from "./sea.frag.glsl?raw";
import vertex from "./sea.vert.glsl?raw";
import { sheet } from "./words.ts";

const FAMILY = "Marea Michroma";

export const titles: Titles = {
  seconds: 24,
  prepare: () => font(FAMILY, michroma),
  print,
};

/** Low water at the start and at the end, high water in between. */
const level = (time: number) => {
  const up = ease.both(span(time, 1, 18.5));
  const down = ease.both(span(time, 19.5, 24));
  return 0.1 + (up - down) * 1.02;
};
