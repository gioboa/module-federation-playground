import { type Grip, moveAt, type Rally, type Slot, type Vec } from "@vetro/court";
import {
  CapsuleGeometry, CylinderGeometry, ExtrudeGeometry, Group, Matrix4, Mesh, MeshLambertMaterial, Path, Shape, SphereGeometry, Vector3,
} from "three";

const UP = new Vector3(0, 1, 0);
const THIGH = 0.46;
const SHIN = 0.46;
const ARM = 0.29;
const FOREARM = 0.27;
/** From the hand to the middle of the racket. */
const RACKET = 0.33;

const KITS = [
  { shirt: "#ffffff", body: "#cbd6f2", racket: "#0c1430" },
  { shirt: "#0c1430", body: "#33426f", racket: "#ffffff" },
] as const;

const smooth = (low: number, high: number, value: number) => {
  const t = Math.min(1, Math.max(0, (value - low) / (high - low)));
  return t * t * (3 - 2 * t);
};

/** Where the hand is and where the racket points: to the racket side, up, and forward. */
type Pose = { hand: Vector3; way: Vector3; twist: number };
const pose = (hand: [number, number, number], way: [number, number, number], twist: number): Pose =>
  ({ hand: new Vector3(...hand), way: new Vector3(...way).normalize(), twist });

const READY = pose([0.12, 1.08, 0.4], [-0.25, 0.85, 0.45], 0);
const BACK: Record<Grip, Pose> = {
  forehand: pose([0.55, 1.2, -0.24], [0.45, 0.6, -0.65], 0.85),
  backhand: pose([-0.36, 1.2, -0.02], [-0.55, 0.6, -0.55], -0.95),
  overhead: pose([0.34, 1.66, -0.16], [0.1, -0.35, -0.9], 0.7),
};
const HIT: Record<Grip, Pose> = {
  forehand: pose([0, 0, 0], [0.85, 0.12, 0.42], 0.1),
  backhand: pose([0, 0, 0], [-0.85, 0.12, 0.42], -0.25),
  overhead: pose([0, 0, 0], [0.12, 0.95, 0.22], 0),
};
const THROUGH: Record<Grip, Pose> = {
  forehand: pose([-0.24, 1.42, 0.34], [-0.6, 0.65, 0.1], -0.6),
  backhand: pose([0.5, 1.42, 0.26], [0.6, 0.65, 0.1], 0.5),
  overhead: pose([-0.24, 0.86, 0.42], [-0.35, -0.65, 0.5], -0.6),
};
