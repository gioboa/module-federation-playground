import type { Spot } from "./dimensions.ts";

/** A run from one place to another. It starts with the speed that was left from the run before, and ends standing. */
export type Move = { start: number; end: number; from: Spot; to: Spot; speed: Spot };

export function moveAt(move: Move, time: number): Spot & { vx: number; vz: number } {
  const span = move.end - move.start;
  if (time >= move.end || span <= 0) return { ...move.to, vx: 0, vz: 0 };
  const s = Math.max(0, (time - move.start) / span);
  // A cubic Hermite curve with a free start and a still end.
  const start = 1 - 3 * s * s + 2 * s ** 3;
  const pull = s - 2 * s * s + s ** 3;
  const dStart = (-6 * s + 6 * s * s) / span;
  const dPull = 1 - 4 * s + 3 * s * s;
  const on = (axis: "x" | "z") => move.to[axis] + (move.from[axis] - move.to[axis]) * start + move.speed[axis] * span * pull;
  const pace = (axis: "x" | "z") => (move.from[axis] - move.to[axis]) * dStart + move.speed[axis] * dPull;
  return { x: on("x"), z: on("z"), vx: pace("x"), vz: pace("z") };
}

/** Leaves a run at some moment for a new place. */
export function redirect(move: Move, time: number, to: Spot, end: number): Move {
  const now = moveAt(move, time);
  return { start: time, end, from: { x: now.x, z: now.z }, to, speed: { x: now.vx, z: now.vz } };
}
