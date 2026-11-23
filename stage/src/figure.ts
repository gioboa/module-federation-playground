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
