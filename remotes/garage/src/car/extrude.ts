import { ExtrudeGeometry, type Shape } from "three";
import { toCreasedNormals } from "three/addons/utils/BufferGeometryUtils.js";

type Bend = (x: number, y: number, z: number) => number;

/**
 * Extrudes a side profile (x along the car, y up) to `width`, centred on z = 0.
 * `bend` then scales z per vertex, which rounds the plan and tapers the cabin.
 */
export function extrude(profile: Shape, width: number, bevel: number, bend: Bend) {
  const geometry = new ExtrudeGeometry(profile, {
    depth: width - bevel * 2,
    bevelSize: bevel,
    bevelOffset: -bevel,
    bevelThickness: bevel,
    bevelSegments: 5,
    curveSegments: 28,
  });
  geometry.translate(0, 0, bevel - width / 2);
  const position = geometry.getAttribute("position");
  for (let i = 0; i < position.count; i++) {
    const [x, y, z] = [position.getX(i), position.getY(i), position.getZ(i)];
    position.setZ(i, z * bend(x, y, z));
  }
  // Smooth over the bevels, sharp where panels meet.
  return toCreasedNormals(geometry, 0.6);
}
