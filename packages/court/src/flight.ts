import {
  BACK_WALL, BALL, GRAVITY, HALF_LENGTH, HALF_WIDTH, netHeight, SERVICE_LINE, sideOf, sideWall, type Team, type Vec,
} from "./dimensions.ts";

/** A piece of the path between two touches. Nothing but gravity acts on it, so any moment can be computed exactly. */
export type Arc = { start: number; end: number; from: Vec; speed: Vec };
export type Touch = { at: number; what: "floor" | "glass" | "mesh" | "net"; spot: Vec; force: number };
/** "bounced" and "over" win the point for the hitter, "net" and "out" lose it. */
export type Verdict = "bounced" | "over" | "net" | "out";
export type Flight = {
  start: number;
  /** When the point is over. The ball rolls on for a moment after that. */
  end: number;
  arcs: Arc[];
  touches: Touch[];
  verdict: Verdict;
};

export type Launch = {
  at: number;
  from: Vec;
  speed: Vec;
  team: Team;
  bounce: number;
  skid: number;
  /** Set on a serve: the side of x where the service box is. */
  box?: number;
};

const EPSILON = 1e-7;
/** Seconds of rolling on after the end. */
const TAIL = 1.7;

export function arcAt(arc: Arc, time: number): Vec {
  const t = time - arc.start;
  return {
    x: arc.from.x + arc.speed.x * t,
    y: arc.from.y + arc.speed.y * t - (GRAVITY / 2) * t * t,
    z: arc.from.z + arc.speed.z * t,
  };
}

export function ballAt(flight: Flight, time: number): Vec {
  const arc = flight.arcs.find(({ end }) => time <= end) ?? flight.arcs.at(-1)!;
  return arcAt(arc, Math.min(Math.max(time, arc.start), arc.end));
}

/** Seconds until something falling reaches a height. */
export const fallTime = (y: number, vy: number, height: number) =>
  (vy + Math.sqrt(Math.max(0, vy * vy + 2 * GRAVITY * (y - height)))) / GRAVITY;

/** Seconds until a wall is reached. */
const until = (from: number, speed: number, wall: number) =>
  Math.abs(speed) < EPSILON ? Infinity : (Math.sign(speed) * wall - from) / speed;
