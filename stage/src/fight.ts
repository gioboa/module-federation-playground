import { Color, type Scene } from "three";
import { type Bullet, clamp, type Fight, game, type Gun, type GunShot, type Script, TAU, turnTowards, type Weapon } from "@colossi/arena";
import type { Actor } from "./actor.ts";
import { RADIUS, ripple } from "./backdrop.ts";
import type { createConfetti } from "./confetti.ts";
import type { createHazards } from "./hazards.ts";
import type { Music } from "./music.ts";
import type { createPlayer } from "./player.ts";
import { REACH } from "./player.ts";
import { type createSwarm, type Flyer, sweep } from "./swarm.ts";

export const HOME = { x: 0, z: -3.6 };
const PHASE_HEALTH = [150, 185, 220];
const OUTSIDE = RADIUS + 5;

interface Shot extends Flyer, Required<Pick<Bullet, "turn" | "push" | "hold">> {
  grazed: boolean;
}
interface Spark extends Flyer, Required<Pick<GunShot, "damage" | "home" | "wave">> {
  life: number;
}

export interface Crew {
  scene: Scene;
  actor: Actor;
  player: ReturnType<typeof createPlayer>;
  bullets: ReturnType<typeof createSwarm>;
  sparks: ReturnType<typeof createSwarm>;
  hazards: ReturnType<typeof createHazards>;
  confetti: ReturnType<typeof createConfetti>;
  music: Music;
  weapon: Weapon;
  rim: string;
  shake(strength: number): void;
  hurt(): void;
  burst(x: number, z: number, power: number): void;
  slow(seconds: number): void;
}
