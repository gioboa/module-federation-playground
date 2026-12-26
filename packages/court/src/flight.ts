import {
  BACK_WALL, BALL, GRAVITY, HALF_LENGTH, HALF_WIDTH, netHeight, SERVICE_LINE, sideOf, sideWall, type Team, type Vec,
} from "./dimensions.ts";

/** A piece of the path between two touches. Nothing but gravity acts on it, so any moment can be computed exactly. */
export type Arc = { start: number; end: number; from: Vec; speed: Vec };
export type Touch = { at: number; what: "floor" | "glass" | "mesh" | "net"; spot: Vec; force: number };
/** "bounced" and "over" win the point for the hitter, "net" and "out" lose it. After a "let" the serve is played again. */
export type Verdict = "bounced" | "over" | "net" | "out" | "let";
export type Flight = {
  start: number;
  /** When the point is over. The ball rolls on for a moment after that. */
  end: number;
  arcs: Arc[];
  touches: Touch[];
  verdict: Verdict;
  /** It brushed the tape of the net, and went on. */
  cord: boolean;
  /** Where it left the court, if it did after a good bounce. */
  exit?: "side" | "back";
};

export type Launch = {
  at: number;
  from: Vec;
  speed: Vec;
  team: Team;
  bounce: number;
  skid: number;
  /** Added to the speed along x at the first bounce. */
  kick?: number;
  /** Set on a serve: the side of x where the service box is. */
  box?: number;
};

const EPSILON = 1e-7;
/** How far below the tape a ball may be and still climb over it. */
const CORD = 0.025;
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

/** The whole path of a shot that nobody touches: the floor, the glass, the mesh, the net and how it ends. */
export function fly({ at, from, speed, team, bounce, skid, kick = 0, box }: Launch): Flight {
  const arcs: Arc[] = [];
  const touches: Touch[] = [];
  const mine = sideOf(team);
  let time = at;
  let p = { ...from };
  let v = { ...speed };
  let bounced = false;
  let outside = false;
  let cord = false;
  let exit: Flight["exit"];
  let ending: { verdict: Verdict; at: number } | undefined;

  const end = (verdict: Verdict) => (ending ??= { verdict, at: time });
  const move = (seconds: number) => {
    const arc = { start: time, end: time + seconds, from: p, speed: v };
    arcs.push(arc);
    p = arcAt(arc, arc.end);
    v = { ...v, y: v.y - GRAVITY * seconds };
    time = arc.end;
  };
  const touch = (what: Touch["what"], force: number) => touches.push({ at: time, what, spot: { ...p }, force: Math.abs(force) });

  for (let i = 0; i < 60 && !(ending && time > ending.at + TAIL); i++) {
    const floor = fallTime(p.y, v.y, BALL);
    const side = outside ? Infinity : until(p.x, v.x, HALF_WIDTH - BALL);
    const back = outside ? Infinity : until(p.z, v.z, HALF_LENGTH - BALL);
    const crossing = -p.z / v.z;
    const net = !outside && crossing > EPSILON ? crossing : Infinity;
    const next = Math.min(floor, side, back, net);
    move(Math.max(0, next));

    if (next === net) {
      const way = Math.sign(v.z);
      if (p.y > netHeight(p.x) + BALL) {
        // Nudged past the net, so that it is not met twice.
        p.z = way * EPSILON * 10;
        continue;
      }
      touch("net", v.z);
      if (!cord && !ending && p.y > netHeight(p.x) - CORD) {
        // The tape takes most of the speed, and the ball drops on the other side.
        cord = true;
        v = { x: v.x * 0.6, y: 0.9 + Math.abs(v.y) * 0.25, z: v.z * 0.36 };
        p.z = way * EPSILON * 10;
        continue;
      }
      end(bounced ? "bounced" : "net");
      v = { x: v.x * 0.15, y: Math.min(v.y, 0) * 0.2, z: -v.z * 0.06 };
      p.z = -way * 0.02;
      continue;
    }

    if (next === floor) {
      touch("floor", v.y);
      if (bounced) end("bounced");
      else if (Math.sign(p.z) === mine) end("net");
      else if (box && (Math.abs(p.z) > SERVICE_LINE || Math.sign(p.x) !== box)) end("out");
      else if (box && cord) end("let");
      if (!bounced) v.x += kick;
      const [up, along] = bounced ? [0.66, 0.75] : [bounce, skid];
      bounced = true;
      v = { x: v.x * along, y: -v.y * up, z: v.z * along };
      p.y = BALL;
      if (v.y < 0.25) break;
      continue;
    }

    const wall = next === back ? BACK_WALL : sideWall(p.z);
    if (p.y > wall.top) {
      if (bounced && !ending) exit = next === back ? "back" : "side";
      end(bounced ? "over" : "out");
      outside = true;
      continue;
    }
    if (!bounced) end("out");
    const glass = p.y <= wall.glass;
    const axis = next === back ? "z" : "x";
    touch(glass ? "glass" : "mesh", v[axis]);
    const [through, along] = glass ? [0.72, 0.92] : [0.42, 0.7];
    v = { x: v.x * along, y: v.y * along, z: v.z * along, [axis]: -v[axis] * through };
    p[axis] = Math.sign(p[axis]) * ((axis === "z" ? HALF_LENGTH : HALF_WIDTH) - BALL);
  }

  const { verdict, at: over } = ending ?? { verdict: "bounced" as const, at: time };
  return { start: at, end: over, arcs, touches, verdict, cord, exit };
}
