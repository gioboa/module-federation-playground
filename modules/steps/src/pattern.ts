export interface Pattern {
  notes: (number | null)[];
  root: number;
  length: number;
  drift: boolean;
}

/** Minor pentatonic, in semitones, one entry per grid row from the bottom. */
export const SCALE = [0, 3, 5, 7, 10, 12, 15, 17];
export const ROWS = SCALE.length;

export interface Store {
  get(): Pattern;
  set(change: Partial<Pattern>): void;
  subscribe(listener: () => void): () => void;
}

export function shuffle(): (number | null)[] {
  return Array.from({ length: 16 }, (_, i) =>
    Math.random() < (i % 4 ? 0.45 : 0.1) ? null : Math.floor(Math.random() * ROWS),
  );
}
