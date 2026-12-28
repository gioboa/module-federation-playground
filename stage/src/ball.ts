import { ballAt, type Rally, type Vec } from "@vetro/court";
import {
  BufferAttribute, BufferGeometry, DoubleSide, type Camera, Color, Group, Mesh, MeshBasicMaterial, ShaderMaterial, SphereGeometry, Vector2, Vector3,
} from "three";
import { Line2 } from "three/addons/lines/Line2.js";
import { LineGeometry } from "three/addons/lines/LineGeometry.js";
import { LineMaterial } from "three/addons/lines/LineMaterial.js";
import { printBall } from "./print.ts";

export const YELLOW = "#e6f531";
const SAMPLES = 40;
const TRAIL = 0.42;

/** Where the ball was in a rally. Before the first hit there is no path yet. */
const place = (rally: Rally, time: number) => {
  const contact = rally.contacts.findLast(({ at }) => at <= time);
  return contact && ballAt(contact.flight, time);
};

/** The ball, the light it leaves behind, and the drawing of the whole rally. */
export function createBall() {
  const group = new Group();
  const ball = new Mesh(new SphereGeometry(1, 24, 16), new MeshBasicMaterial({ map: printBall(YELLOW, "Wilson") }));
  ball.castShadow = true;

  const spots = new Float32Array(SAMPLES * 2 * 3);
  const shares = new Float32Array(SAMPLES * 2);
  const index: number[] = [];
  for (let i = 0; i < SAMPLES; i++) {
    shares[i * 2] = shares[i * 2 + 1] = i / (SAMPLES - 1);
    if (i) index.push(i * 2 - 2, i * 2 - 1, i * 2, i * 2, i * 2 - 1, i * 2 + 1);
  }
  const ribbon = new BufferGeometry();
  ribbon.setAttribute("position", new BufferAttribute(spots, 3));
  ribbon.setAttribute("share", new BufferAttribute(shares, 1));
  ribbon.setIndex(index);
  const trail = new Mesh(ribbon, new ShaderMaterial({
    uniforms: { color: { value: new Color(YELLOW) }, heat: { value: 0 } },
    vertexShader: "attribute float share; varying float s; void main() { s = share; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
    fragmentShader: "uniform vec3 color; uniform float heat; varying float s; void main() { vec3 hot = mix(vec3(1.0, 0.95, 0.8), vec3(1.0, 0.32, 0.08), min(1.0, s * 1.6)); gl_FragColor = vec4(mix(mix(color, vec3(1.0), s * 0.4), hot, heat), pow(1.0 - s, 2.0) * (0.7 + heat * 0.25));\n#include <colorspace_fragment>\n}",
    transparent: true, depthWrite: false, side: DoubleSide,
  }));
  trail.frustumCulled = false;

  const ink = new LineMaterial({ color: YELLOW, linewidth: 2, transparent: true, opacity: 0 });
  let drawing = new Line2(new LineGeometry(), ink);
  drawing.visible = false;
  let drawn = "";
  group.add(ball, trail, drawing);

  function draw(rally: Rally, until: number) {
    const key = `${rally.id}:${rally.contacts.length}:${Math.round(until * 20)}`;
    if (key === drawn) return;
    drawn = key;
    const points: number[] = [];
    for (const { at, until: end, flight } of rally.contacts) {
      for (let time = at; time < Math.min(end, until); time += 0.03) {
        const { x, y, z } = ballAt(flight, time);
        points.push(x, y, z);
      }
    }
    group.remove(drawing);
    drawing.geometry.dispose();
    const geometry = new LineGeometry();
    if (points.length > 5) geometry.setPositions(points);
    drawing = new Line2(geometry, ink);
    drawing.visible = points.length > 5;
    drawing.frustumCulled = false;
    group.add(drawing);
  }

  const side = new Vector3();
  const way = new Vector3();
  const look = new Vector3();
  return {
    group,
    resize: (size: Vector2) => ink.resolution.copy(size),
    /** `shown` is how much of the drawing can be seen. */
    update(rally: Rally, spot: Vec, time: number, delta: number, camera: Camera, shown: number) {
      ball.position.set(spot.x, spot.y, spot.z);
      const far = camera.position.distanceTo(ball.position);
      const radius = Math.max(0.034, 0.0052 * far);
      ball.scale.setScalar(radius);
      // The name faces the camera and rolls a little, or nobody could read it.
      ball.quaternion.copy(camera.quaternion);
      ball.rotateZ(Math.sin(time * 2.4) * 0.35);

      // Fast shots leave a hot trail.
      const speed = rally.contacts.findLast(({ at }) => at <= time)?.speed ?? 0;
      trail.material.uniforms.heat!.value = Math.min(1, Math.max(0, (speed - 72) / 30));
      const path = Array.from({ length: SAMPLES }, (_, i) => place(rally, time - (i / (SAMPLES - 1)) * TRAIL));
      let last: Vec | undefined = path[0];
      trail.visible = Boolean(last);
      if (last) {
        for (let i = 0; i < SAMPLES; i++) {
          const here: Vec = path[i] ?? last;
          const next: Vec = path[i + 1] ?? here;
          way.set(here.x - next.x, here.y - next.y, here.z - next.z);
          look.set(here.x, here.y, here.z).sub(camera.position);
          if (way.lengthSq() > 1e-8) side.crossVectors(way, look).normalize();
          const wide = radius * 0.85 * (1 - i / SAMPLES);
          spots.set([here.x + side.x * wide, here.y + side.y * wide, here.z + side.z * wide], i * 6);
          spots.set([here.x - side.x * wide, here.y - side.y * wide, here.z - side.z * wide], i * 6 + 3);
          last = here;
        }
        ribbon.getAttribute("position").needsUpdate = true;
      }

      ink.opacity += (shown - ink.opacity) * (1 - Math.exp(-delta * 5));
      if (ink.opacity > 0.01) draw(rally, time);
      else drawing.visible = false;
      if (ink.opacity <= 0.01) drawn = "";
    },
  };
}
