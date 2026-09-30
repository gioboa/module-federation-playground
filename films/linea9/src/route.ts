/** The route of the line. Seen from far enough, it is a 9. */
const CORNERS = [
  [14, 118], [44, 118], [80, 82], [80, 28], [62, 10], [32, 10], [14, 28], [14, 48], [32, 66], [80, 66],
] as const;
const BEND = 9;

export interface Point {
  x: number;
  y: number;
}
