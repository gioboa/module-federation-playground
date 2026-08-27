import { AmbientLight, DirectionalLight, HemisphereLight, PCFShadowMap, PerspectiveCamera, Scene, Vector3, WebGLRenderer } from "three";
import { clamp, type Command, game, type GiantModule, type GiantSign, lerp, type Weapon, type WeaponModule } from "@colossi/arena";
import { type Actor, createActor } from "./actor.ts";
import { createBackdrop, ripple } from "./backdrop.ts";
import { createBanner } from "./banner.ts";
import { createConfetti } from "./confetti.ts";
import { createFight, HOME } from "./fight.ts";
import { createHazards } from "./hazards.ts";
import { createInput } from "./input.ts";
import { createLens } from "./lens.ts";
import { createMusic } from "./music.ts";
import { createPlayer } from "./player.ts";
import { readProgress, saveProgress } from "./progress.ts";
import { findGiant, load, type Roster } from "./remotes.ts";
import { spark } from "./spark.ts";
import { createSwarm } from "./swarm.ts";

const STEP = 1 / 60;
const INTRO = 2.1;

export async function play(canvas: HTMLCanvasElement, roster: Roster) {
  const renderer = new WebGLRenderer({ canvas, antialias: false, powerPreference: "high-performance" });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;
  const scene = new Scene();
  const camera = new PerspectiveCamera(42, 1, 0.1, 220);
  const lens = createLens(renderer);
  const backdrop = createBackdrop();
  const banner = createBanner(renderer.capabilities.getMaxAnisotropy());
  const player = createPlayer();
  const bullets = createSwarm(1400);
  const sparks = createSwarm(300, 1.6);
  const hazards = createHazards();
  const confetti = createConfetti();
  const input = createInput(canvas);
  const music = createMusic(roster.orchestra);
  const progress = readProgress();

  const sun = new DirectionalLight("#fff6e8", 2.6);
  sun.position.set(-6, 15, 9);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, { left: -11, right: 11, top: 11, bottom: -11, near: 1, far: 40 });
  sun.shadow.normalBias = 0.05;
  scene.add(sun, new AmbientLight("#ffffff", 0.7), new HemisphereLight("#ffffff", "#c9a9b8", 1.1));
  scene.add(backdrop.group, banner.group, player.group, player.trail, hazards.group, bullets.mesh, sparks.mesh, confetti.mesh);
  player.group.visible = player.trail.visible = false;

  let actor: Actor | undefined;
  let module: GiantModule | undefined;
  let fight: ReturnType<typeof createFight> | undefined;
  let weapon: Weapon = spark;
  let time = 0;
  let since = 0;
  let slow = 0;
  let shaking = 0;
  let fighting = 0;
  let debt = 0;
  let visit = 0;
  let freshWorld = true;

  // ---- What is on the stage

  const save = () => saveProgress(progress);
  const current = () => game.get().giants[game.get().selected];

  function dress(sign: GiantSign) {
    backdrop.world(sign.world, freshWorld);
    freshWorld = false;
    banner.write(sign.title, sign.world.ink);
    const { style } = document.documentElement;
    style.setProperty("--ink", sign.world.ink);
    style.setProperty("--sky", sign.world.skyLow);
    document.querySelector<HTMLMetaElement>("meta[name=theme-color]")!.content = sign.world.skyTop;
  }

  /** Colours change at once, from the manifest. The giant drops in when its code is here. */
  async function present() {
    const sign = current();
    if (!sign) return;
    const mine = ++visit;
    fight?.dispose();
    fight = undefined;
    actor?.dispose();
    actor = module = undefined;
    player.group.visible = player.trail.visible = false;
    dress(sign);
    game.set({ screen: "title", arrival: "coming" });
    try {
      const loaded = await load<GiantModule>(sign.id, "giant");
      if (mine !== visit) return;
      module = loaded;
      put();
      music.play(loaded.theme);
      music.mood(0);
      game.set({ arrival: "here" });
    } catch (error) {
      console.error(error);
      if (mine === visit) game.set({ arrival: "missing" });
    }
  }

  function put() {
    actor?.dispose();
    actor = createActor(module!);
    scene.add(actor.group);
  }

  function start() {
    if (!module || !actor || !["title", "won", "lost"].includes(game.get().screen)) return;
    fight?.dispose();
    fight = undefined;
    if (game.get().screen !== "title") put();
    actor.move(HOME.x, HOME.z, 1);
    player.reset();
    player.paint(weapon.color);
    since = 0;
    ripple(0, 0, 1.2);
    music.mood(1);
    game.set({ screen: "intro", hp: game.get().maxHp, phase: 0, health: 1, score: 0, grazes: 0, dash: 1 });
  }

  function begin() {
    fight = createFight({
      scene, actor: actor!, player, bullets, sparks, hazards, confetti, music, weapon, rim: current().world.bullet,
      shake: (strength) => (shaking = Math.max(shaking, strength)),
      hurt: lens.hurt,
      burst: (x, z, power) => lens.burst({ x, y: 1.4, z }, camera, power),
      slow: (seconds) => (slow = Math.max(slow, seconds)),
    });
    since = 0;
    game.set({ screen: "fight" });
  }

  function finish(won: boolean) {
    const { score, seconds, grazes } = fight!.result();
    const { id, world } = current();
    since = 0;
    slow = 0.9;
    shaking = 1;
    fight!.clear();
    if (won) {
      const { x, z } = actor!.position;
      actor!.shatter(scene);
      confetti.throw(x, 2, z, 320, [world.bullet, world.line, world.skyTop, "#ffffff"], 13);
      lens.burst({ x, y: 1.6, z }, camera, 2.2);
      lens.flash(0.55);
      ripple(x, z, 2.4);
      if (!progress.beaten.includes(id)) progress.beaten.push(id);
      progress.best[id] = Math.max(progress.best[id] ?? 0, score);
      save();
      void arm();
      void encore();
    }
    music.sound(won ? "burst" : "lose");
    music.mood(0);
    game.set({ screen: won ? "won" : "lost", score, seconds, grazes, beaten: [...progress.beaten], best: { ...progress.best } });
  }

  // ---- Weapons and guests

  /** The weapons of the beaten giants. Their code is loaded when one is picked up. */
  async function arm() {
    const { giants } = game.get();
    const owned = giants.filter(({ id }) => progress.beaten.includes(id));
    const cards = owned.map(({ id, weapon: name, world }) => ({ id, name, color: world.bullet }));
    game.set({ weapons: [{ id: "", name: spark.name, color: spark.color }, ...cards] });
    if (progress.weapon && !owned.some(({ id }) => id === progress.weapon)) return;
    await wield(progress.weapon);
  }

  async function wield(id: string) {
    let next = spark;
    try {
      if (id) next = (await load<WeaponModule>(id, "weapon")).weapon;
    } catch (error) {
      // The old spark always works.
      console.error(error);
      id = "";
    }
    weapon = next;
    progress.weapon = id;
    save();
    game.set({ weapon: id });
  }

  async function encore() {
    const regulars = game.get().giants.slice(0, roster.giants.length);
    if (regulars.length && regulars.every(({ id }) => progress.beaten.includes(id))) await invite(roster.encore).catch(console.error);
  }

  async function invite(address: string) {
    const giant = await findGiant(address);
    const { giants } = game.get();
    const known = giants.findIndex(({ id }) => id === giant.id);
    if (known >= 0) return known;
    game.set({ giants: [...giants, giant] });
    if (!progress.summoned.includes(address)) progress.summoned.push(address);
    save();
    void arm();
    return giants.length;
  }

  function select(index: number) {
    const { giants, screen } = game.get();
    if (screen === "intro" || screen === "fight" || !giants.length) return;
    game.set({ selected: (index + giants.length) % giants.length });
    void present();
  }

  function obey(command: Command) {
    const { screen, selected } = game.get();
    switch (command.type) {
      case "select": return select(selected + command.step);
      case "start":
      case "again": return start();
      case "leave": return screen === "intro" ? undefined : void present();
      case "retry": return void present();
      case "wield": return void wield(command.weapon);
      case "assist":
        progress.assist = command.on;
        save();
        return game.set({ assist: command.on });
      case "sound":
        progress.sound = command.on;
        save();
        music.mute(!command.on);
        return game.set({ sound: command.on });
      case "summon":
        return void invite(command.address).then(
          (index) => (command.done(), select(index)),
          (error) => command.done(error instanceof TypeError ? "Nobody answers at that address" : error.message),
        );
    }
  }

  // ---- The picture

  let ratio = Math.min(devicePixelRatio, 2);
  let late = 0;
  function resize() {
    renderer.setPixelRatio(ratio);
    renderer.setSize(innerWidth, innerHeight, false);
    lens.resize(innerWidth, innerHeight, ratio);
    camera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix();
  }
  addEventListener("resize", resize);
  resize();

  /** Fewer pixels for computers that cannot keep up. */
  function keepUp(dt: number) {
    late = lerp(late, dt > 1 / 40 ? 1 : 0, 0.03);
    if (late < 0.8 || ratio <= 0.4) return;
    late = 0;
    ratio = Math.max(0.4, ratio * 0.7);
    sun.castShadow = ratio > 0.6;
    resize();
  }

  const eye = new Vector3(0, 7, 24);
  const look = new Vector3(0, 3, 0);
  const wantEye = new Vector3();
  const wantLook = new Vector3();
  function film(dt: number) {
    const { screen } = game.get();
    // Narrow windows need more distance to see the whole arena.
    const far = Math.max(1, 1.28 / camera.aspect);
    const { x, z } = player.state;
    if (screen === "title") {
      wantEye.set(Math.sin(time * 0.22) * 3.2, 3.4, 13.5 * Math.max(1, 0.74 / camera.aspect));
      wantLook.set(0, 1.15, 0);
    } else if (screen === "intro") {
      wantEye.set(4.5 - since * 2, 2.2 + since * 1.4, 6.5 * far);
      wantLook.set(0, 2.4, -3.4);
    } else if (screen === "won" && since < 1.6) {
      wantEye.set(3, 6, 10 * far);
      wantLook.set(0, 1.5, -2);
    } else {
      wantEye.set(x * 0.16, 17.5 * far, 12.2 * far + z * 0.12);
      wantLook.set(x * 0.12, 0, -0.4 + z * 0.08);
    }
    const ease = 1 - Math.exp(-dt * (screen === "fight" ? 5 : 3));
    eye.lerp(wantEye, ease);
    look.lerp(wantLook, ease);
    shaking *= Math.exp(-dt * 6);
    const jolt = shaking * 0.55;
    camera.position.set(eye.x + Math.sin(time * 71) * jolt, eye.y + Math.sin(time * 83) * jolt, eye.z);
    camera.lookAt(look);
    camera.rotation.z += Math.sin(time * 61) * jolt * 0.02;
  }

  let before = performance.now();
  function frame(now: number) {
    const real = Math.min(0.14, (now - before) / 1000);
    before = now;
    keepUp(real);
    slow -= real;
    const dt = real * (slow > 0 ? 0.25 : 1);
    time += dt;
    since += dt;
    const beat = music.beat(dt);
    const wish = input.wish();
    const { screen } = game.get();

    if (screen === "intro" && since > INTRO) begin();
    if (screen === "fight" && fight) {
      debt += dt;
      const dash = input.dash();
      for (let first = true; debt >= STEP && !fight.ended; first = false) {
        fight.step(STEP, beat, wish, first && dash);
        debt -= STEP;
      }
      fight.draw();
      if (fight.ended) finish(fight.ended === "won");
    } else {
      debt = 0;
      input.dash();
      if (screen === "won") player.step(dt, wish, false);
    }

    const mood = screen === "fight" && fight ? fight.mood : 0;
    if (actor?.update(dt, time, mood, beat)) {
      ripple(actor.position.x, actor.position.z, 2);
      shaking = Math.max(shaking, 0.8);
      const { world } = current();
      confetti.throw(actor.position.x, 0.2, actor.position.z, 40, [world.line, world.bullet, "#ffffff"], 8);
      music.sound("land");
    }
    if (player.group.visible) player.draw(dt, time);
    fighting = lerp(fighting, screen === "title" ? 0 : 1, 1 - Math.exp(-dt * 3));
    banner.update(dt, time, clamp(fighting));
    backdrop.update(dt, time, beat);
    confetti.update(dt);
    lens.update(real);
    film(dt);
    lens.render(scene, camera);
  }

  // ---- Curtain up

  game.serve(obey);
  game.set({ assist: progress.assist, sound: progress.sound, beaten: [...progress.beaten], best: { ...progress.best } });
  music.mute(!progress.sound);

  const addresses = [...roster.giants, ...progress.summoned.filter((address) => !roster.giants.includes(address))];
  const found = await Promise.allSettled(addresses.map(findGiant));
  const giants = found.flatMap((result) => (result.status === "fulfilled" ? [result.value] : (console.error(result.reason), [])));
  if (!giants.length) throw new Error("No giant answered");
  game.set({ giants });
  await document.fonts.load('200px "Bowlby One"').catch(() => {});
  void arm();
  void present();
  renderer.setAnimationLoop(frame);
}
