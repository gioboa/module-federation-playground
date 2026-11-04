import { other, type Team } from "./dimensions.ts";

export type Score = {
  points: readonly [number, number];
  games: readonly [number, number];
  /** Finished sets. */
  sets: readonly (readonly [number, number])[];
  winner?: Team;
};

export const LOVE: Score = { points: [0, 0], games: [0, 0], sets: [] };

const add = (pair: readonly [number, number], team: Team): [number, number] =>
  team === 0 ? [pair[0] + 1, pair[1]] : [pair[0], pair[1] + 1];

export const isTieBreak = ({ games }: Score) => games[0] === 6 && games[1] === 6;

/** At 40–40 the next point wins the game. */
export const isGoldenPoint = (score: Score) => !isTieBreak(score) && score.points[0] === 3 && score.points[1] === 3;
