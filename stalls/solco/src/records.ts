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

export const RECORDS: readonly Record[] = [
  {
    title: "Lungomare", artist: "I Gabbiani", color: "#f2643d", bpm: 104, wave: "triangle", price: 1800,
    tune: ["....x.......x...", "..x...x...x.....", "x.......x.....x.", "...x.......x....", ".....x.......x..", "x...x...x...x.x."],
  },
  {
    title: "Motorino", artist: "Due Tempi", color: "#f0b51f", bpm: 148, wave: "square", price: 1600,
    tune: ["..x...x...x...x.", "x...x...........", "........x...x...", ".x.x.....x.x....", ".....x.x.....x.x", "x.x.x.x.x.x.x.xx"],
  },
  {
    title: "Dopopranzo", artist: "Trio Persiana", color: "#3aa787", bpm: 76, wave: "sine", price: 2200,
    tune: ["........x.......", "x...........x...", "....x.........x.", "..x.......x.....", "......x.........", "x.......x......."],
  },
];

export const PRESSING = 600;

export function toggle(tune: Tune, row: number, beat: number): Tune {
  return tune.map((line, i) =>
    i === row ? line.slice(0, beat) + (line[beat] === "x" ? "." : "x") + line.slice(beat + 1) : line,
  );
}

export const isEdited = (record: Record, tune: Tune) => tune.join() !== record.tune.join();
