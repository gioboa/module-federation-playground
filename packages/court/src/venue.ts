import type { Object3D } from "three";

type Color = string;

/** What the stage needs to know about a place. All colours are #rrggbb. */
export type Venue = {
  /** The turf that suits the place. */
  turf: "blue" | "clay" | "green";
  /** The floor around the turf. */
  deck: { pattern: "planks" | "tiles" | "cobbles" | "slabs"; color: Color; gap: Color };
  sun: { color: Color; strength: number; from: readonly [number, number, number] };
  /** Light from above and light from the ground. */
  air: { sky: Color; ground: Color; strength: number };
  build(): Built;
};

export type Built = {
  /** Everything that stands on the ground. It grows out of it when the place appears. */
  land: Object3D;
  /** The sky. */
  air: Object3D;
  /** `shown` is how much of the sky can be seen, `cheer` how happy the people are, both from 0 to 1. */
  update(delta: number, shown: number, cheer: number): void;
  dispose(): void;
};

/** What a place exposes. */
export type VenueModule = { venue: Venue };
