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
