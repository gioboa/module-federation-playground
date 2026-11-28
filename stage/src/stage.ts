import { type Card, type Slot, SURFACES, pointNames, tape, view } from "@vetro/court";
import { DirectionalLight, HemisphereLight, PCFShadowMap, PerspectiveCamera, Scene, Vector2, WebGLRenderer } from "three";
import { createBall } from "./ball.ts";
import { createCage } from "./cage.ts";
import { createDigits } from "./digits.ts";
import { createDirector } from "./director.ts";
import { createFigure } from "./figure.ts";
import { createFloor } from "./floor.ts";
import { createLabels } from "./labels.ts";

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
  const camera = new PerspectiveCamera(34, 1, 0.1, 260);
  const floor = createFloor(SURFACES[view.surface]);
  const digits = createDigits();
  const cage = createCage();
  const ball = createBall();
  const figures = ([0, 0, 1, 1] as const).map(createFigure);
  const labels = createLabels(host, onPick);
  const director = createDirector(camera, calm);
  scene.add(floor.group, digits.group, cage.group, ball.group, ...figures.map(({ group }) => group));

  const sun = new DirectionalLight("#ffffff", 2.3);
  sun.position.set(-7, 16, 7);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.radius = 5;
  Object.assign(sun.shadow.camera, { left: -13, right: 13, top: 13, bottom: -13, near: 1, far: 40 });
  scene.add(sun, new HemisphereLight("#ffffff", "#8fa3d8", 1.7));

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

  let surface = view.surface;
  const leaveView = view.subscribe(() => {
    if (view.surface === surface) return;
    surface = view.surface;
    const { x, z } = tape.ball ?? { x: 0, z: 0 };
    floor.repaint(SURFACES[surface], x, z);
  });
