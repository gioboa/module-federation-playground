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

  return {
    mesh,
    throw(x: number, y: number, z: number, count: number, colors: readonly string[], force = 5) {
      for (let i = 0; i < count && bits.length < MOST; i++) {
        const angle = Math.random() * TAU;
        const up = Math.random();
        const push = force * (0.35 + Math.random() * 0.8);
        bits.push({
          at: new Vector3(x, y, z),
          way: new Vector3(Math.cos(angle) * push * (1 - up * 0.6), push * (0.3 + up), Math.sin(angle) * push * (1 - up * 0.6)),
          axis: new Vector3().randomDirection(),
          turn: Math.random() * TAU,
          life: 0.7 + Math.random() * 1.1,
          size: 0.6 + Math.random() * 0.9,
          color: new Color(colors[i % colors.length]),
        });
      }
    },
    update(dt: number) {
      sweep(bits, (bit) => (bit.life -= dt) > 0);
      bits.forEach((bit, i) => {
        bit.way.multiplyScalar(Math.exp(-dt * 1.6));
        bit.way.y -= dt * 9;
        bit.at.addScaledVector(bit.way, dt);
        if (bit.at.y < 0.06 && Math.hypot(bit.at.x, bit.at.z) < 10) {
          bit.at.y = 0.06;
          bit.way.y *= -0.3;
        }
        bit.turn += dt * 11;
        quaternion.setFromAxisAngle(bit.axis, bit.turn);
        mesh.setMatrixAt(i, matrix.compose(bit.at, quaternion, scale.setScalar(bit.size * Math.min(1, bit.life * 3))));
        mesh.setColorAt(i, bit.color);
      });
      mesh.count = bits.length;
      mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    },
  };
}
