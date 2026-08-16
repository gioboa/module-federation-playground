import {
  BackSide, CircleGeometry, Color, ConeGeometry, CylinderGeometry, Group, InstancedMesh, Matrix4, Mesh, MeshToonMaterial,
  Quaternion, ShaderMaterial, ShadowMaterial, SphereGeometry, TorusGeometry, Vector3, Vector4, BoxGeometry,
} from "three";
import { TAU, type World } from "@colossi/arena";
import { changeWorld, worldGLSL, worldUniforms } from "./shaders/world.ts";

export const RADIUS = 10;
const RIPPLES = 6;

const sky = new ShaderMaterial({
  uniforms: worldUniforms,
  side: BackSide,
  depthWrite: false,
  vertexShader: `varying vec3 vWay; void main() { vWay = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
  fragmentShader: /* glsl */ `
    ${worldGLSL}
    varying vec3 vWay;
    void main() {
      vec3 way = normalize(vWay);
      float angle = atan(way.z, way.x);
      // The wipe reaches the horizon after the floor, then climbs.
      float now = arrived(12.0 + (way.y + 0.6) * 14.0, angle);
      vec3 top = mix(uSkyTop[0], uSkyTop[1], now);
      vec3 low = mix(uSkyLow[0], uSkyLow[1], now);
      float height = smoothstep(-0.35, 0.75, way.y);
      // Sun rays from the horizon behind the giant.
      vec2 from = vec2(way.x, way.y + 0.42);
      float rays = step(0.0, sin(atan(from.y, from.x) * 22.0 + uTime * 0.25));
      vec3 color = mix(low, top, height);
      color = mix(color, low, rays * 0.32 * smoothstep(0.9, 0.0, way.y) * step(way.z, 0.4));
      gl_FragColor = vec4(color, 1.0);
    }
  `,
});
