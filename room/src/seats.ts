import { type Film, placeOf, seatIds } from "@controcampo/projector";
import { BufferGeometry, CapsuleGeometry, Color, Group, InstancedMesh, Matrix4, MeshStandardMaterial, SphereGeometry } from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

const FABRIC = new Color("#b9b4ab");
const POINTED = new Color("#ffffff");

/** One armchair, facing the screen. */
function chair(): BufferGeometry {
  const seat = new RoundedBoxGeometry(0.52, 0.16, 0.5, 3, 0.06).translate(0, 0.45, 0);
  const back = new RoundedBoxGeometry(0.54, 0.68, 0.13, 3, 0.06).rotateX(-0.14).translate(0, 0.8, 0.28);
  const arms = [-0.31, 0.31].map((x) => new RoundedBoxGeometry(0.07, 0.07, 0.46, 2, 0.03).translate(x, 0.66, 0.02));
  const legs = [-0.31, 0.31].map((x) => new RoundedBoxGeometry(0.05, 0.64, 0.28, 2, 0.02).translate(x, 0.32, 0.06));
  return mergeGeometries([seat, back, ...arms, ...legs]);
}

function person(): BufferGeometry {
  const body = new CapsuleGeometry(0.185, 0.3, 6, 14).scale(1.12, 1, 0.72).translate(0, 0.78, 0.1);
  const head = new SphereGeometry(0.115, 18, 14).scale(0.92, 1.12, 1).translate(0, 1.22, 0.08);
  return mergeGeometries([body, head]);
}

/** All the seats in one draw call, and the people who came before you in another. */
export function createSeats(taken: readonly string[]) {
  const group = new Group();
  const chairs = new InstancedMesh(chair(), new MeshStandardMaterial({ roughness: 0.82 }), seatIds.length);
  const people = new InstancedMesh(person(), new MeshStandardMaterial({ color: "#2b2a2e", roughness: 0.95 }), taken.length);
  const matrix = new Matrix4();
  seatIds.forEach((id, i) => {
    const { x, y, z } = placeOf(id);
    // Rows bend, so every seat turns a little towards the screen.
    matrix.makeRotationY(x * 0.036).setPosition(x, y, z);
    chairs.setMatrixAt(i, matrix);
    chairs.setColorAt(i, FABRIC);
  });
  taken.forEach((id, i) => {
    const { x, y, z } = placeOf(id);
    matrix.makeRotationY(x * 0.036 + Math.sin(i * 7.3) * 0.12).setPosition(x + Math.sin(i * 3.1) * 0.03, y - 0.03 + Math.sin(i * 5.7) * 0.05, z);
    people.setMatrixAt(i, matrix);
  });
  group.add(chairs, people);

  return {
    group,
    chairs,
    paint(film: Film, chosen: readonly string[], pointed?: string) {
      const accent = new Color(film.accent);
      seatIds.forEach((id, i) => chairs.setColorAt(i, chosen.includes(id) ? accent : id === pointed ? POINTED : FABRIC));
      chairs.instanceColor!.needsUpdate = true;
    },
  };
}
