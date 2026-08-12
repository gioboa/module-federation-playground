import type { Material, Object3D } from "three";

/** A giant's attack: a generator that yields how many seconds to wait. */
export type Script = Generator<number, void, void>;

/** Angles are in radians on the floor, 0 towards +x and a quarter turn towards the camera. */
export interface Bullet {
  angle: number;
  speed: number;
  /** Diameter. */
  size?: number;
  /** Where it starts. The giant's position if left out. */
  x?: number;
  z?: number;
  /** Radians per second. */
  turn?: number;
  /** Change of speed per second. */
  push?: number;
  /** Seconds it stands still first, as a warning. */
  hold?: number;
  color?: string;
}
