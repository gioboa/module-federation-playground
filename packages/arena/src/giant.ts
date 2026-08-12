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

/** Everything a giant can do to the player. */
export interface Fight {
  readonly giant: { x: number; z: number };
  readonly player: { readonly x: number; readonly z: number };
  /** Radius of the arena, whose centre is 0, 0. */
  readonly radius: number;
  /** Seconds since the fight began. */
  readonly time: number;
  /** Beats of the music so far, with fractions. */
  readonly beat: number;
  /** The weapon that the player holds. */
  readonly weapon: string;
  /** Angle from the giant, or another place, to the player. */
  aim(x?: number, z?: number): number;
  shoot(bullet: Bullet): void;
  ring(count: number, bullet: Bullet): void;
  /** A ray that is drawn thin for `warn` seconds and then burns. The angle can move. */
  beam(ray: { angle: number | (() => number); width?: number; warn?: number; seconds: number }): void;
  /** Marks a circle on the floor, then hits it. */
  slam(circle: { x: number; z: number; radius: number; warn?: number }): void;
  /** Glides the giant to a place in the arena. */
  move(x: number, z: number, seconds: number): void;
  shake(strength: number): void;
  random(): number;
}

/** Makes a toy material that takes part in hit flashes. */
export type Paint = (color: string, options?: { shine?: boolean; glow?: number }) => Material;

export interface Giant {
  /** Stands on the floor, facing the camera. */
  object: Object3D;
  /** Of the part that can be hit. */
  radius: number;
  /** `mood` goes from 0, on show, to 1, 2 and 3 as it gets angrier. */
  update(dt: number, time: number, mood: number, beat: number): void;
  /** One per phase. Each is started again when it ends. */
  attacks: ((fight: Fight) => Script)[];
}

export interface Theme {
  bpm: number;
  /** Semitones above A2, one for each scale step. */
  scale: readonly number[];
  /** Sixteen steps. A digit is a scale step, a dot is a rest. */
  bass: string;
  lead: string;
  wave: OscillatorType;
}

export interface GiantModule {
  theme: Theme;
  create(paint: Paint): Giant;
}

export interface GunShot {
  /** Away from the line to the target. */
  angle?: number;
  speed?: number;
  damage?: number;
  size?: number;
  /** How fast it turns towards the target, in radians per second. */
  home?: number;
  /** Sideways swing. */
  wave?: number;
  /** Sideways start. */
  side?: number;
}

export interface Gun {
  shoot(shot: GunShot): void;
}

export interface Weapon {
  name: string;
  color: string;
  /** Seconds between two calls of fire. */
  interval: number;
  fire(gun: Gun, count: number): void;
}

export interface WeaponModule {
  weapon: Weapon;
}
