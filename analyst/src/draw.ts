import { ballAt, GRAVITY, LABELS, type Rally } from "@vetro/court";

const YELLOW = "#e6f531";
/** A rally fills the width after this many seconds, then the line gets denser. */
const SHORTEST = 14;
const EDGE = 12;

/** Metres at the top of the picture. It makes room for a lob, slowly. */
let ceiling = 4;

/** The seconds from the serve to the end, or to now. */
export function spanOf(rally: Rally, live: number) {
  const start = rally.toss.at(-1)!.end;
  const end = Math.max(start, Math.min(live, rally.decided ?? Infinity));
  return { start, end, scale: Math.max(SHORTEST, end - start) };
}
