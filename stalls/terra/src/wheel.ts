import {
  AmbientLight, CylinderGeometry, DirectionalLight, DoubleSide, LatheGeometry, Mesh, MeshStandardMaterial,
  PerspectiveCamera, Scene, Vector2, WebGLRenderer,
} from "three";
import { radiusAt, type Shape } from "./vase.ts";

const HEIGHT = 2.6;
const STEPS = 120;

/** The potter's wheel: a turning vase that follows the shape it is given. */
export function createWheel(canvas: HTMLCanvasElement) {
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  const scene = new Scene();
  const camera = new PerspectiveCamera(32, 1, 0.1, 50);
  camera.position.set(0, 1.4, 7.4);
  camera.lookAt(0, 0.12, 0);

  const sun = new DirectionalLight("#fff4e0", 3);
  sun.position.set(-3, 4, 4);
  scene.add(sun, new AmbientLight("#dfe9ff", 1.4));

  const clay = new MeshStandardMaterial({ side: DoubleSide });
  const vase = new Mesh(new LatheGeometry(), clay);
  vase.position.y = -HEIGHT / 2;
  const plate = new Mesh(
    new CylinderGeometry(1.2, 1.24, 0.14, 64),
    new MeshStandardMaterial({ color: "#6b625d", roughness: 0.7 }),
  );
  plate.position.y = -HEIGHT / 2 - 0.08;
  scene.add(vase, plate);

  let shown: number[] = [];
  let target: Shape = [];

  function throwClay() {
    // Fingers leave fine rings in the clay, and one mark that shows it turning.
    const points = Array.from({ length: STEPS + 1 }, (_, i) => {
      const height = i / STEPS;
      return new Vector2(radiusAt(shown, height) + Math.sin(i * 0.9) * 0.006, height * HEIGHT);
    });
    vase.geometry.dispose();
    vase.geometry = new LatheGeometry([new Vector2(0, 0), ...points], 72);
    const position = vase.geometry.attributes.position;
    for (let i = 0; i < position.count; i++) {
      const x = position.getX(i);
      const z = position.getZ(i);
      const wobble = 1 + 0.018 * Math.sin(Math.atan2(z, x) * 3 + position.getY(i) * 2);
      position.setX(i, x * wobble);
      position.setZ(i, z * wobble);
    }
    vase.geometry.computeVertexNormals();
  }

  function resize() {
    const { clientWidth: width, clientHeight: height } = canvas;
    if (!width || !height) return;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  }
  const resizing = new ResizeObserver(resize);
  resizing.observe(canvas);

  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  function frame() {
    const moving = target.some((radius, i) => Math.abs(radius - shown[i]) > 0.001);
    if (moving) {
      shown = target.map((radius, i) => shown[i] + (radius - shown[i]) * 0.25);
      throwClay();
    }
    if (!calm.matches) vase.rotation.y += 0.03;
    renderer.render(scene, camera);
  }

  // A stall nobody is looking at does not need to turn.
  const watching = new IntersectionObserver(([entry]) =>
    renderer.setAnimationLoop(entry.isIntersecting ? frame : null),
  );
  watching.observe(canvas);

  return {
    shape(next: Shape) {
      target = next;
      if (shown.length) return;
      shown = [...next];
      throwClay();
    },
    glaze(color: string, raw: boolean) {
      clay.color.set(color);
      clay.roughness = raw ? 0.95 : 0.22;
    },
    /** Height on the vase, from 0 to 1, for a height on the canvas. */
    heightAt(y: number) {
      const visible = 2 * Math.tan((camera.fov * Math.PI) / 360) * camera.position.length();
      return Math.min(1, Math.max(0, 0.5 + ((0.5 - y / canvas.clientHeight) * visible + 0.12) / HEIGHT));
    },
    dispose() {
      renderer.setAnimationLoop(null);
      watching.disconnect();
      resizing.disconnect();
      vase.geometry.dispose();
      plate.geometry.dispose();
      clay.dispose();
      plate.material.dispose();
      renderer.dispose();
    },
  };
}
