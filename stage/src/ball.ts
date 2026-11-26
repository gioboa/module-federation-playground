import { ballAt, type Rally, type Vec } from "@vetro/court";
import {
  BufferAttribute, BufferGeometry, DoubleSide, type Camera, Color, Group, Mesh, MeshBasicMaterial, ShaderMaterial, SphereGeometry, Vector2, Vector3,
} from "three";
import { Line2 } from "three/addons/lines/Line2.js";
import { LineGeometry } from "three/addons/lines/LineGeometry.js";
import { LineMaterial } from "three/addons/lines/LineMaterial.js";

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
  const ball = new Mesh(new SphereGeometry(1, 24, 16), new MeshBasicMaterial({ color: YELLOW }));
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
    uniforms: { color: { value: new Color(YELLOW) } },
    vertexShader: "attribute float share; varying float s; void main() { s = share; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
    fragmentShader: "uniform vec3 color; varying float s; void main() { gl_FragColor = vec4(mix(color, vec3(1.0), s * 0.4), pow(1.0 - s, 2.0) * 0.75);\n#include <colorspace_fragment>\n}",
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
