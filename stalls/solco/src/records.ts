export const BEATS = 16;
/** A minor pentatonic scale from top to bottom, then the drum. Nothing sounds wrong. */
export const ROWS = ["C", "A", "G", "E", "D", "Drum"] as const;

/** One string per row, one character per beat. */
export type Tune = readonly string[];

export interface Record {
  title: string;
  artist: string;
  color: string;
  bpm: number;
  wave: OscillatorType;
  price: number;
  tune: Tune;
}
