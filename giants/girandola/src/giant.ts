import { type Fight, type GiantModule, type Script, TAU } from "@colossi/arena";
import { BufferGeometry, CylinderGeometry, Float32BufferAttribute, Group, Mesh, SphereGeometry } from "three";

export const theme: GiantModule["theme"] = {
  bpm: 132, wave: "square", scale: [0, 2, 4, 7, 9, 12, 14, 16],
  bass: "0.0.3.3.4.4.2.3.", lead: "5.7.6.5.4.2.3.4.",
};

const PAPERS = ["#ff4b33", "#ffb020", "#1fb5a8", "#fff3d6", "#e83e8c", "#3d7bff"];

/** One sail of paper, folded from its edge back to the pin. */
function sail() {
  const geometry = new BufferGeometry();
  const out = 2.35;
  const corner = [out * 0.42, out * 0.98, 0.12];
  const tip = [out, 0.08, 0.1];
  const fold = [out * 0.52, out * 0.3, 0.55];
  const pin = [0, 0, 0.42];
  const back = [0, 0, 0];
  const faces = [back, tip, corner, tip, fold, corner, fold, pin, corner, back, corner, tip, tip, corner, fold, fold, corner, pin];
  geometry.setAttribute("position", new Float32BufferAttribute(faces.flat(), 3));
  geometry.computeVertexNormals();
  return geometry;
}
