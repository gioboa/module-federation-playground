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
