import { Color, InstancedMesh, Matrix4, MeshBasicMaterial, PlaneGeometry, DoubleSide, Quaternion, Vector3 } from "three";
import { TAU } from "@colossi/arena";
import { sweep } from "./swarm.ts";

const MOST = 700;

/** Paper bits: for hits, for bullets that are cleared, and for the end of a giant. */
export function createConfetti() {
  const mesh = new InstancedMesh(new PlaneGeometry(0.2, 0.3), new MeshBasicMaterial({ side: DoubleSide }), MOST);
  mesh.frustumCulled = false;
  mesh.count = 0;
  const bits: { at: Vector3; way: Vector3; axis: Vector3; turn: number; life: number; size: number; color: Color }[] = [];
  const matrix = new Matrix4();
  const quaternion = new Quaternion();
  const scale = new Vector3();
