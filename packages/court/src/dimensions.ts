/** Metres. x runs along the net, y goes up, z runs from one back glass to the other. The net is at z = 0. */
export type Vec = { x: number; y: number; z: number };
export type Spot = { x: number; z: number };
export type Team = 0 | 1;

export const HALF_WIDTH = 5;
export const HALF_LENGTH = 10;
export const SERVICE_LINE = 6.95;
export const BALL = 0.034;
export const GRAVITY = 9.81;

/** The net hangs from 92 cm at the posts to 88 cm in the middle. */
export const netHeight = (x: number) => 0.88 + 0.04 * Math.min(1, Math.abs(x) / HALF_WIDTH);

/** Side walls step down as they come forward: glass at the back, mesh along the middle. */
export function sideWall(z: number) {
  const back = HALF_LENGTH - Math.abs(z);
  if (back <= 2) return { glass: 3, top: 4 };
  if (back <= 4) return { glass: 2, top: 3 };
  return { glass: 0, top: 3 };
}

export const BACK_WALL = { glass: 3, top: 4 } as const;

/** Team 0 plays at positive z, team 1 at negative z. */
export const sideOf = (team: Team) => (team === 0 ? 1 : -1);
export const other = (team: Team): Team => (team === 0 ? 1 : 0);
export const clamp = (value: number, low: number, high: number) => Math.min(high, Math.max(low, value));
