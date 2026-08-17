import { Color, DynamicDrawUsage, InstancedBufferAttribute, InstancedBufferGeometry, Mesh, PlaneGeometry, ShaderMaterial } from "three";

/** One round thing that flies over the floor. */
export interface Flyer {
  x: number;
  z: number;
  angle: number;
  speed: number;
  size: number;
  age: number;
  color: Color;
}
