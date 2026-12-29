import { type Card, type Slot, SURFACES, pointNames, tape, view } from "@vetro/court";
import { DirectionalLight, HemisphereLight, PCFShadowMap, PerspectiveCamera, Scene, Vector2, WebGLRenderer } from "three";
import { createBall } from "./ball.ts";
import { createCage } from "./cage.ts";
import { createDigits } from "./digits.ts";
import { createDirector } from "./director.ts";
import { createFigure } from "./figure.ts";
import { createFloor } from "./floor.ts";
import { createImpacts } from "./impacts.ts";
import { createLabels } from "./labels.ts";
import { createLamps } from "./lamps.ts";
import { createPlaces } from "./places.ts";
import { createTactics } from "./tactics.ts";

export type { Card, Slot };
export type StageOptions = { onPick: (place: number) => void };

const ease = (from: number, to: number, value: number) => {
  const t = Math.min(1, Math.max(0, (value - from) / (to - from)));
  return 1 - (1 - t) ** 3;
};

/** Draws the moment that is on the tape. It never changes the match. */
export function mountStage(host: HTMLElement, { onPick }: StageOptions) {
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const renderer = new WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;
  const { domElement: canvas } = renderer;
  canvas.setAttribute("role", "img");
  canvas.setAttribute("aria-label", "A padel match, seen in 3D");
  canvas.style.cssText = "position:absolute;inset:0;width:100%;height:100%;display:block";
  host.append(canvas);

  const scene = new Scene();
  const camera = new PerspectiveCamera(44, 1, 0.1, 2400);
  const floor = createFloor(SURFACES[view.surface]);
  const tactics = createTactics();
  const impacts = createImpacts();
  const digits = createDigits();
  const cage = createCage();
  const ball = createBall();
  const figures = ([0, 0, 1, 1] as const).map(createFigure);
  const labels = createLabels(host, onPick);
  const director = createDirector(camera, calm);
  scene.add(createLamps(), tactics.group, impacts.group, floor.group, digits.group, cage.group, ball.group, ...figures.map(({ group }) => group));

  const sun = new DirectionalLight("#ffe9cf", 2.5);
  sun.position.set(-7, 16, 7);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.radius = 5;
  Object.assign(sun.shadow.camera, { left: -13, right: 13, top: 13, bottom: -13, near: 1, far: 40 });
  const air = new HemisphereLight("#dfe9ff", "#b08a78", 1.7);
  scene.add(sun, air);

  let detail = 1;
  let slow = 0;
  let before = tape.time;
  const size = new Vector2(1, 1);

  function resize() {
    const { clientWidth: width, clientHeight: height } = host;
    if (!width || !height) return;
    size.set(width, height);
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2) * detail);
    renderer.setSize(width, height, false);
    // The page keeps some room free at the bottom, so the picture moves up and gets a little smaller.
    const bottom = Number.parseFloat(getComputedStyle(host).getPropertyValue("--stage-bottom")) || 0;
    camera.aspect = width / height;
    director.room = height / (height - bottom);
    camera.setViewOffset(width, height, 0, bottom / 2, width, height);
    ball.resize(size);
  }
  const resizing = new ResizeObserver(resize);
  resizing.observe(host);
  resize();

  /** Fewer pixels for computers that cannot keep up. */
  function keepUp(delta: number) {
    slow = slow * 0.95 + (delta > 0.03 && delta < 1 ? 0.05 : 0);
    if (slow < 0.8 || detail <= 0.45) return;
    detail *= 0.75;
    slow = 0;
    resize();
  }

  const places = createPlaces(scene, sun, air, floor.lay, calm);
  if (view.venue) places.show(view.venue);

  let surface = view.surface;
  const leaveView = view.subscribe(() => {
    if (view.venue) places.show(view.venue);
    if (view.surface === surface) return;
    surface = view.surface;
    const { x, z } = tape.ball ?? { x: 0, z: 0 };
    floor.repaint(SURFACES[surface], x, z);
  });

  const leaveTape = tape.onFrame((time, delta) => {
    const { match, rally } = tape;
    const played = tape.ball;
    if (!match || !rally || !played) return;
    let spot = played;
    keepUp(delta);
    const step = time - before;
    before = time;

    const { opening } = director;
    floor.draw(ease(0.02, 0.45, opening));
    cage.raise(ease(0.4, 0.8, opening));
    labels.show(opening > 0.8);
    digits.group.visible = opening > 0.6;

    const slots = match.lineupAt(time);
    figures.forEach((figure, place) => {
      if (figure.dress(slots[place]!, Math.abs(step) > 0.5)) floor.arrive(...foot(figure.top));
      figure.hide(opening < 0.3 + place * 0.1);
      figure.update(rally, time, step, delta, spot);
    });

    // Until it is dropped, the ball goes wherever the hand of the server goes.
    if (!tape.contact && time < rally.toss[0]!.start) {
      const { x, y, z } = figures[rally.serving]!.free;
      spot = { x, y: y + 0.06, z };
    }
    const contact = tape.contact;
    const touches = contact ? contact.flight.touches.filter(({ at }) => at <= Math.max(contact.until, rally.decided ?? 0) + 2) : [];
    const past = rally.contacts.flatMap((one) => (one === contact ? [] : one.flight.touches.filter(({ at }) => at <= one.until && at <= time)));
    const all = [...past, ...touches];
    floor.update(time, all, delta);
    cage.update(time, all);

    const decided = rally.decided !== undefined && time >= rally.decided;
    const over = decided && rally.winner !== undefined ? time - rally.decided! : 0;
    const score = decided && rally.after ? rally.after : rally.before;
    // The last point of a game would show 0–0 at once, so the winners keep their number until the next serve.
    digits.show(pointNames(decided && rally.after?.points.every((points) => points === 0) ? rally.before : score));
    digits.update(delta);

    places.update(delta, over > 0 ? Math.max(0, 1 - over / 3) : 0);
    tactics.update(rally, contact, time, delta, view.tactics && opening > 0.8);
    const shock = contact && contact.speed > 85 && time - contact.at < 0.5 ? Math.exp((contact.at - time) * 9) : 0;
    director.update(view.camera, spot, step, delta, over > 0.35 ? over : 0, shock);
    impacts.update(rally, time, camera);
    ball.update(rally, spot, time, delta, camera, over > 0.1 || !tape.isLive ? 0.85 : 0);
    renderer.render(scene, camera);
    labels.update(figures, rally, time, camera, size.x, size.y);
  });

  return () => {
    leaveTape();
    leaveView();
    resizing.disconnect();
    labels.dispose();
    places.dispose();
    renderer.dispose();
    canvas.remove();
  };
}

const foot = ({ x, z }: { x: number; z: number }): [number, number] => [x, z];
