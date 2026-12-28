import type { Grip, ShotName } from "@vetro/court";
import { Vector3 } from "three";

/** Where the hand is and where the racket points: to the racket side, up, and forward. `twist` turns the shoulders. */
export type Pose = { hand: Vector3; way: Vector3; twist: number };
type Triple = readonly [number, number, number];
const pose = (hand: Triple, way: Triple, twist: number): Pose => ({ hand: new Vector3(...hand), way: new Vector3(...way).normalize(), twist });

export const READY = pose([0.06, 1.1, 0.42], [-0.3, 0.82, 0.48], 0);
/** After a point: up in the air, or hanging down. */
export const JOY = pose([0.3, 1.92, 0.12], [0.15, 1, 0.1], 0);
export const SORROW = pose([0.3, 0.78, 0.1], [0.1, -0.95, 0.35], 0);

/** Taken back for a ball that has bounced. */
const BACK: Record<Grip, Pose> = {
  forehand: pose([0.56, 1.22, -0.28], [0.4, 0.62, -0.68], 0.95),
  backhand: pose([-0.38, 1.2, -0.06], [-0.5, 0.6, -0.62], -1.05),
  overhead: pose([0.32, 1.68, -0.18], [0.12, -0.3, -0.95], 0.95),
};
/** At the net there is no time for that: the racket stays in front. */
const SHORT: Record<Grip, Pose> = {
  forehand: pose([0.4, 1.28, 0.16], [0.45, 0.85, -0.05], 0.4),
  backhand: pose([-0.24, 1.28, 0.2], [-0.5, 0.85, -0.05], -0.5),
  overhead: BACK.overhead,
};
const SERVE = pose([0.5, 0.98, -0.34], [0.4, -0.25, -0.88], 0.8);

export const HIT: Record<Grip, Pose> = {
  forehand: pose([0, 0, 0], [0.85, 0.12, 0.42], 0.1),
  backhand: pose([0, 0, 0], [-0.85, 0.12, 0.42], -0.25),
  overhead: pose([0, 0, 0], [0.12, 0.95, 0.22], 0.05),
};

/** How a stroke ends says which one it was. For a forehand; a backhand ends on the other side. */
const THROUGH: Record<ShotName, Pose & { seconds: number }> = {
  saque: { ...pose([-0.02, 1.22, 0.5], [-0.25, 0.8, 0.5], -0.35), seconds: 0.2 },
  derecha: { ...pose([-0.26, 1.44, 0.3], [-0.65, 0.62, 0.05], -0.7), seconds: 0.17 },
  reves: { ...pose([-0.26, 1.44, 0.3], [-0.65, 0.62, 0.05], -0.7), seconds: 0.17 },
  volea: { ...pose([0.12, 1.12, 0.56], [0.35, 0.6, 0.7], -0.12), seconds: 0.13 },
  // Up after the ball, and the racket stays open.
  globo: { ...pose([0.06, 1.66, 0.4], [0.1, 0.96, 0.22], -0.25), seconds: 0.26 },
  chiquita: { ...pose([0.1, 1.02, 0.56], [0.2, 0.42, 0.88], -0.15), seconds: 0.22 },
  dejada: { ...pose([0.16, 0.95, 0.5], [0.55, 0.3, 0.75], 0), seconds: 0.2 },
  // Cut from above, in front of the body.
  bandeja: { ...pose([-0.06, 1.14, 0.56], [-0.3, 0.12, 0.94], -0.4), seconds: 0.22 },
  // Around the side of the ball, as if it was being peeled.
  vibora: { ...pose([-0.4, 1.2, 0.3], [-0.92, 0.1, 0.25], -0.85), seconds: 0.18 },
  remate: { ...pose([-0.28, 0.76, 0.4], [-0.4, -0.8, 0.4], -0.9), seconds: 0.13 },
};
const mirrored = ({ hand, way, twist, seconds }: Pose & { seconds: number }) => ({
  hand: new Vector3(-hand.x, hand.y, hand.z), way: new Vector3(-way.x, way.y, way.z), twist: -twist * 0.7, seconds,
});

/** Where the racket goes before the ball comes, when it starts, and how long the last part takes. */
export function prepare(grip: Grip, volley: boolean, serve: boolean) {
  if (serve) return { pose: SERVE, from: 0.75, swing: 0.2 };
  if (grip === "overhead") return { pose: BACK.overhead, from: 0.75, swing: 0.13 };
  return volley ? { pose: SHORT[grip], from: 0.42, swing: 0.1 } : { pose: BACK[grip], from: 0.65, swing: 0.17 };
}

export const finish = (shot: ShotName, grip: Grip) => (grip === "backhand" ? mirrored(THROUGH[shot]) : THROUGH[shot]);
