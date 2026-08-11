/** Colours of the arena while a giant is in it, all as #rrggbb. */
export interface World {
  skyTop: string;
  skyLow: string;
  floor: string;
  line: string;
  /** Rim of the giant's bullets. */
  bullet: string;
  /** Text that is readable on the sky. */
  ink: string;
}
