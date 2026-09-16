import { game, type Giant, type GiantModule, TAU, type Weapon } from "@colossi/arena";
import { Group, MeshBasicMaterial, Scene, Vector3 } from "three";
import type { Actor } from "../src/actor.ts";
import { type Crew, createFight, HOME } from "../src/fight.ts";
import { createHazards } from "../src/hazards.ts";
import { createPlayer } from "../src/player.ts";
import { spark } from "../src/spark.ts";
import type { Flyer } from "../src/swarm.ts";

const STEP = 1 / 60;
const LOOK = [0.1, 0.2, 0.3, 0.42, 0.55];

/** A fight without a picture, against somebody who looks half a second ahead. */
export function rehearse({ create }: Pick<GiantModule, "create">, { weapon = spark, idle = false }: { weapon?: Weapon; idle?: boolean } = {}) {
  game.set({ hp: 5, assist: false });
  const giant: Giant = create(() => new MeshBasicMaterial());
  const position = new Vector3(HOME.x, 0, HOME.z);
  let glide: { x: number; z: number; left: number } | undefined;
  const actor = { giant, position, group: new Group(), hit() {}, move: (x: number, z: number, left: number) => (glide = { x, z, left }) } as unknown as Actor;
  const player = createPlayer();
  let shots: readonly Flyer[] = [];
  const hazards = createHazards();
  const circles: { x: number; z: number; radius: number; until: number }[] = [];
  const rays: { angle: number | (() => number); width?: number; until: number }[] = [];
  let time = 0;
  let most = 0;

  const crew: Crew = {
    scene: new Scene(), actor, player, weapon, rim: "#ff0000",
    bullets: { most: 1400, draw: (list: readonly Flyer[]) => (shots = list) } as unknown as Crew["bullets"],
    sparks: { most: 300, draw() {} } as unknown as Crew["sparks"],
    hazards: {
      ...hazards,
      slam(color, circle, strike) {
        circles.push({ ...circle, until: time + (circle.warn ?? 0.9) + 0.2 });
        hazards.slam(color, circle, strike);
      },
      beam(from, color, ray) {
        rays.push({ ...ray, until: time + (ray.warn ?? 0.8) + ray.seconds });
        hazards.beam(from, color, ray);
      },
    },
    confetti: { throw() {} } as unknown as Crew["confetti"],
    music: { sound() {}, mood() {} } as unknown as Crew["music"],
    shake() {}, hurt() {}, burst() {}, slow() {},
  };
  const fight = createFight(crew);
  player.reset();

  /** How bad it would be to go that way. */
  function danger(wx: number, wz: number) {
    let bad = 0;
    for (const later of LOOK) {
      let x = player.state.x + wx * 8.5 * later;
      let z = player.state.z + wz * 8.5 * later;
      const far = Math.hypot(x, z);
      if (far > 9.5) (x *= 9.5 / far), (z *= 9.5 / far);
      for (const shot of shots) {
        const sx = shot.x + Math.cos(shot.angle) * shot.speed * later;
        const sz = shot.z + Math.sin(shot.angle) * shot.speed * later;
        const gap = Math.hypot(sx - x, sz - z) - shot.size * 0.36 - 0.2;
        if (gap < 0.75) bad += (gap < 0.12 ? 40 : 0.6 / (gap + 0.1)) / (0.4 + later);
      }
      for (const circle of circles) if (circle.until > time && Math.hypot(circle.x - x, circle.z - z) < circle.radius + 0.5) bad += 12;
      for (const ray of rays) {
        if (ray.until < time) continue;
        const angle = typeof ray.angle === "function" ? ray.angle() : ray.angle;
        const along = (x - position.x) * Math.cos(angle) + (z - position.z) * Math.sin(angle);
        const across = Math.abs((z - position.z) * Math.cos(angle) - (x - position.x) * Math.sin(angle));
        if (along > 0 && across < (ray.width ?? 0.7) / 2 + 0.7) bad += 14;
      }
      const near = Math.hypot(x - position.x, z - position.z);
      if (near < giant.radius + 1.6) bad += 25;
      bad += Math.hypot(x, z - 4) * 0.12;
    }
    return bad;
  }
