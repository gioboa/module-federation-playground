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

/** Best of three sets, golden point, tie-break at six all. */
export function award(score: Score, team: Team): Score {
  if (score.winner !== undefined) return score;
  const points = add(score.points, team);
  const lead = points[team] - points[other(team)];
  const won = isTieBreak(score) ? points[team] >= 7 && lead >= 2 : points[team] >= 4;
  if (!won) return { ...score, points };

  const games = add(score.games, team);
  const most = games[team];
  if (!(most === 7 || (most === 6 && games[other(team)] <= 4))) return { ...score, points: [0, 0], games };

  const sets = [...score.sets, games];
  const taken = sets.filter((set) => set[team] > set[other(team)]).length;
  return { points: [0, 0], games: [0, 0], sets, ...(taken === 2 && { winner: team }) };
}

export function pointNames(score: Score): [string, string] {
  const name = (points: number) => (isTieBreak(score) ? String(points) : ["0", "15", "30", "40"][points]!);
  return [name(score.points[0]), name(score.points[1])];
}
