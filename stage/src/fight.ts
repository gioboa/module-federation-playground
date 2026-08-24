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

  const fight: Fight = {
    giant: actor.position,
    player: player.state,
    radius: RADIUS,
    weapon: weapon.name,
    get time() { return time; },
    get beat() { return beat; },
    aim: (x = actor.position.x, z = actor.position.z) => Math.atan2(player.state.z - z, player.state.x - x),
    shoot({ angle, speed, size = 0.62, x = actor.position.x, z = actor.position.z, turn = 0, push = 0, hold = 0, color: tint = rim }) {
      if (shots.length >= crew.bullets.most) return;
      shots.push({ x, z, angle, speed, size, turn, push, hold, age: 0, color: color(tint), grazed: false });
    },
    ring(count, bullet) {
      for (let i = 0; i < count; i++) fight.shoot({ ...bullet, angle: bullet.angle + (i / count) * TAU });
    },
    beam: (ray) => hazards.beam(actor.position, rim, ray),
    slam: (circle) =>
      hazards.slam(rim, circle, () => {
        ripple(circle.x, circle.z, 1);
        crew.shake(0.35);
        music.sound("slam");
        confetti.throw(circle.x, 0.2, circle.z, 10, [rim, "#ffffff"], 5);
      }),
    move: (x, z, seconds) => actor.move(x, z, seconds),
    shake: crew.shake,
    random: Math.random,
  };

  const gun: Gun = {
    shoot({ angle = 0, speed = 21, damage = 1, size = 0.34, home = 0, wave = 0, side = 0 }) {
      const { x, z } = player.state;
      const ahead = Math.atan2(actor.position.z - z, actor.position.x - x);
      sparks.push({
        x: x + Math.cos(ahead) * 0.6 - Math.sin(ahead) * side,
        z: z + Math.sin(ahead) * 0.6 + Math.cos(ahead) * side,
        angle: ahead + angle, speed, damage: assist ? damage * 6 : damage, size, home, wave, age: 0, life: 1.7, color: color(weapon.color),
      });
    },
  };

  function clearShots() {
    for (const { x, z, color: tint } of shots.splice(0)) confetti.throw(x, 0.7, z, 1, [`#${tint.getHexString()}`], 2);
    hazards.clear();
  }

  function nextPhase() {
    clearShots();
    phase++;
    if (phase >= phases) {
      ended = "won";
      return;
    }
    health = PHASE_HEALTH[phase];
    script = undefined;
    wait = 1.5;
    actor.move(HOME.x, HOME.z, 1);
    ripple(actor.position.x, actor.position.z, 1.6);
    crew.burst(actor.position.x, actor.position.z, 0.8);
    crew.shake(0.7);
    crew.slow(0.5);
    music.mood(phase + 1);
    music.sound("phase");
  }

  function takeHit() {
    const { x, z } = player.state;
    player.state.safe = 1.5;
    if (!assist) hp--;
    crew.hurt();
    crew.shake(0.6);
    crew.slow(0.25);
    ripple(x, z, 1.2);
    music.sound("hurt");
    confetti.throw(x, 0.7, z, 26, ["#ff4b33", "#fff3d6"], 7);
    // A little room to recover.
    sweep(shots, (shot) => Math.hypot(shot.x - x, shot.z - z) > 3.5);
    if (hp <= 0) {
      ended = "lost";
      player.state.out = true;
    }
  }

  return {
    get mood() { return phase + 1; },
    get ended() { return ended; },
    result: () => ({ score: Math.round(score + (ended === "won" ? 3000 + hp * 500 + Math.max(0, 120 - time) * 25 : 0)), seconds: Math.round(time), grazes }),
    /** The end: nothing flies any more. */
    clear() {
      clearShots();
      sparks.length = 0;
      this.draw();
    },
    step(dt: number, now: number, wish: { x: number; z: number }, dash: boolean) {
      time += dt;
      beat = now;
      if (player.step(dt, wish, dash)) {
        music.sound("dash");
        ripple(player.state.x, player.state.z, 0.5);
      }
      const { x, z } = player.state;

      // The giant. A long wait in slow frames must not lose attacks, so waits add up.
      wait -= dt;
      for (let guard = 0; wait <= 0 && guard < 40; guard++) {
        script ??= giant.attacks[phase](fight);
        const step = script.next();
        if (step.done) script = undefined;
        wait += step.done ? 0.35 : Math.max(0.001, step.value);
      }

      // The player's weapon fires by itself.
      reload -= dt;
      if (reload <= 0) {
        reload += weapon.interval;
        weapon.fire(gun, fired++);
        if (fired % 2) music.sound("shot");
      }

      let damage = 0;
      const target = actor.position;
      sweep(sparks, (spark) => {
        spark.age += dt;
        if (spark.home) spark.angle = turnTowards(spark.angle, Math.atan2(target.z - spark.z, target.x - spark.x), spark.home * dt);
        const swing = spark.wave ? Math.cos(spark.age * 14) * spark.wave : 0;
        spark.x += (Math.cos(spark.angle) * spark.speed - Math.sin(spark.angle) * swing) * dt;
        spark.z += (Math.sin(spark.angle) * spark.speed + Math.cos(spark.angle) * swing) * dt;
        if (Math.hypot(spark.x - target.x, spark.z - target.z) < giant.radius + spark.size * 0.5) {
          damage += spark.damage;
          if (Math.random() < 0.35) confetti.throw(spark.x, 0.9, spark.z, 1, [weapon.color, "#ffffff"], 4);
          return false;
        }
        return spark.age < spark.life && Math.hypot(spark.x, spark.z) < OUTSIDE;
      });
      if (damage) {
        actor.hit();
        score += damage * 5;
        health -= damage;
      }

      let struck = false;
      sweep(shots, (shot) => {
        shot.age += dt;
        if (shot.age > shot.hold) {
          shot.speed = Math.max(0.4, shot.speed + shot.push * dt);
          shot.angle += shot.turn * dt;
          shot.x += Math.cos(shot.angle) * shot.speed * dt;
          shot.z += Math.sin(shot.angle) * shot.speed * dt;
        }
        const far = Math.hypot(shot.x - x, shot.z - z);
        if (far < shot.size * 0.36 + REACH && shot.age > shot.hold) {
          if (player.state.safe > 0) return true;
          struck = true;
          return false;
        }
        if (!shot.grazed && far < shot.size * 0.5 + 0.7 && player.state.safe <= 0) {
          shot.grazed = true;
          grazes++;
          score += 25;
          music.sound("graze");
          confetti.throw((shot.x + x) / 2, 0.7, (shot.z + z) / 2, 1, ["#ffffff"], 2);
        }
        return shot.age < 14 && Math.hypot(shot.x, shot.z) < OUTSIDE;
      });
      const burnt = hazards.step(dt, x, z, REACH);
      // Leaning on a giant hurts as well, and pushes away.
      const near = giant.radius + 0.35 - Math.hypot(x - target.x, z - target.z);
      if (near > 0) {
        const away = Math.atan2(z - target.z, x - target.x);
        player.state.x += Math.cos(away) * near;
        player.state.z += Math.sin(away) * near;
      }
      if ((struck || burnt || near > 0) && player.state.safe <= 0) takeHit();
      if (health <= 0 && !ended) nextPhase();

      game.set({
        hp, phase: Math.min(phase, phases - 1), phases, grazes,
        health: ended === "won" ? 0 : clamp(Math.ceil((health / PHASE_HEALTH[Math.min(phase, phases - 1)]) * 100) / 100),
        score: Math.round(score),
        dash: Math.floor(player.dash() * 20) / 20,
      });
    },
    draw() {
      crew.bullets.draw(shots);
      crew.sparks.draw(sparks);
    },
    dispose() {
      shots.length = sparks.length = 0;
      hazards.clear();
      crew.bullets.draw(shots);
      crew.sparks.draw(sparks);
    },
  };
}

