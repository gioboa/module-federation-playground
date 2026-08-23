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

/** One fight, from the first shot to the last. `step` runs at a fixed pace. */
export function createFight(crew: Crew) {
  const { actor, player, hazards, confetti, music, weapon, rim } = crew;
  const { giant } = actor;
  const shots: Shot[] = [];
  const sparks: Spark[] = [];
  const colors = new Map<string, Color>();
  const color = (name: string) => colors.get(name) ?? colors.set(name, new Color(name)).get(name)!;
  const { assist, maxHp } = game.get();
  const phases = Math.min(PHASE_HEALTH.length, giant.attacks.length);

  let time = 0;
  let beat = 0;
  let phase = 0;
  let health = PHASE_HEALTH[0];
  let hp = maxHp;
  let score = 0;
  let grazes = 0;
  let wait = 0.6;
  let script: Script | undefined;
  let reload = 0;
  let fired = 0;
  let ended: "won" | "lost" | undefined;
