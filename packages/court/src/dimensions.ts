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
