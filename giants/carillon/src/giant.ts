import { type Fight, type GiantModule, type Script, TAU } from "@colossi/arena";
import { ConeGeometry, CylinderGeometry, Group, Mesh, ShaderMaterial, SphereGeometry, TorusGeometry } from "three";
import fragmentShader from "./drum.frag.glsl?raw";
import vertexShader from "./drum.vert.glsl?raw";

export const theme: GiantModule["theme"] = {
  bpm: 112, wave: "triangle", scale: [3, 5, 7, 8, 10, 12, 15, 17],
  bass: "0...4...3...4...", lead: "5.6.7.4.5.3.4.2.",
};

export const create: GiantModule["create"] = (paint) => {
  const object = new Group();
  const stripes = new ShaderMaterial({ uniforms: { uTurn: { value: 0 } }, vertexShader, fragmentShader });
  const drum = new Mesh(new CylinderGeometry(1.45, 1.6, 1.9, 48), stripes);
  drum.position.y = 1.35;
  const gold = () => paint("#ffb829", { shine: true });
  const base = new Mesh(new CylinderGeometry(1.95, 2.1, 0.4, 48), gold());
  base.position.y = 0.2;
  const lid = new Mesh(new CylinderGeometry(1.7, 1.55, 0.25, 48), gold());
  lid.position.y = 2.4;

  const crank = new Group();
  crank.position.set(1.6, 1.4, 0);
  const rod = new Mesh(new CylinderGeometry(0.09, 0.09, 0.7, 12), gold());
  rod.rotation.z = Math.PI / 2;
  rod.position.x = 0.3;
  const wings = [-1, 1].map((side) => {
    const wing = new Mesh(new TorusGeometry(0.3, 0.11, 12, 24), gold());
    wing.rotation.y = Math.PI / 2;
    wing.position.set(0.68, side * 0.3, 0);
    return wing;
  });
  crank.add(rod, ...wings);
