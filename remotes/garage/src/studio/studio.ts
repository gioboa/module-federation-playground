import type { CarId } from "@casello/trip";
import {
  ACESFilmicToneMapping, Color, DirectionalLight, Fog, HemisphereLight, PCFShadowMap,
  PerspectiveCamera, PMREMGenerator, Scene, WebGLRenderer,
} from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { createCar, type CarModel } from "../car/create.ts";
import { createGround } from "./ground.ts";
import { createOrbit } from "./orbit.ts";
import { skyAt } from "./sky.ts";

export interface Studio {
  setCar(id: CarId, paint: string): void;
  setPaint(paint: string): void;
  setHour(hour: number): void;
  dispose(): void;
}

/** Eases towards a target and lands on it exactly. */
const settle = (value: number, target: number, ease: number) =>
  Math.abs(target - value) < 0.002 ? target : value + (target - value) * ease;

export function createStudio(canvas: HTMLCanvasElement): Studio {
  const renderer = new WebGLRenderer({ canvas, antialias: true });
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;

  const scene = new Scene();
  scene.background = new Color();
  scene.fog = new Fog(0, 11, 34);
  const pmrem = new PMREMGenerator(renderer);
  const environment = pmrem.fromScene(new RoomEnvironment(), 0.04);
  pmrem.dispose();
  scene.environment = environment.texture;

  const camera = new PerspectiveCamera(30, 1, 0.1, 80);
  const ambient = new HemisphereLight("#fff", "#59605c", 0.6);
  const sun = new DirectionalLight("#fff", 2);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.radius = 6;
  sun.shadow.normalBias = 0.03;
  Object.assign(sun.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5, near: 1, far: 30 });
  const ground = createGround();
  const orbit = createOrbit(canvas, 0.62);
  scene.add(ambient, sun, ground.group);

  let car: CarModel | undefined;
  const paint = new Color();
  let hour = 9;
  let shownHour = 9;
  let drop = 0;
  /** What the last frame showed. An unchanged scene is not drawn again. */
  let drawn = "";

  function resize() {
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    if (!width || !height) return;
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    // Narrow screens step back, so the longest car still fits.
    const distance = Math.max(10.5, 13.5 / camera.aspect);
    camera.position.set(0, distance * 0.24, distance);
    camera.lookAt(0, width > 720 ? 0.05 : 0.7, 0);
    camera.updateProjectionMatrix();
    drawn = "";
  }
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  resize();

  function light() {
    const { sky, sun: colour, night, height } = skyAt(shownHour);
    (scene.background as Color).copy(sky);
    scene.fog!.color.copy(sky);
    scene.environmentIntensity = 0.75 - night * 0.55;
    ambient.intensity = 0.7 - night * 0.45;
    sun.color.copy(colour);
    sun.intensity = 2.6 - night * 1.9;
    sun.position.set((shownHour - 12) * 0.7, 3 + height * 7, 6);
    car?.setNight(night);
  }

  let last = performance.now();
  renderer.setAnimationLoop((now: number) => {
    const seconds = Math.min(0.05, Math.max(0, now - last) / 1000);
    last = now;
    const ease = 1 - Math.exp(-seconds * 6);
    shownHour = settle(shownHour, hour, ease);
    drop = settle(drop, 0, ease);
    const angle = orbit.step(seconds);
    car?.paint.lerp(paint, ease);
    const state = [shownHour, drop, angle, car?.group.id, car?.paint.getHexString()].join();
    if (state === drawn) return;
    drawn = state;
    light();
    if (car) {
      car.group.position.y = drop;
      car.group.rotation.y = angle;
    }
    renderer.render(scene, camera);
  });

  return {
    setCar(id, colour) {
      if (car) {
        scene.remove(car.group);
        car.dispose();
        // The next car is lowered into the bay.
        drop = 0.5;
      }
      paint.set(colour);
      car = createCar(id, colour);
      scene.add(car.group);
    },
    setPaint: (colour) => void paint.set(colour),
    setHour: (next) => void (hour = next),
    dispose() {
      renderer.setAnimationLoop(null);
      observer.disconnect();
      orbit.dispose();
      car?.dispose();
      ground.dispose();
      environment.dispose();
      renderer.dispose();
    },
  };
}
