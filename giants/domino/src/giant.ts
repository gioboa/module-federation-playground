import { type Fight, type GiantModule, type Script, TAU } from "@colossi/arena";
import { Group } from "three";
import { tile } from "./tile.ts";

export const theme: GiantModule["theme"] = {
  bpm: 124, wave: "sawtooth", scale: [0, 3, 5, 6, 7, 10, 12, 15],
  bass: "00.0..3.00.0..5.", lead: "6...5.4.3...2.1.",
};
