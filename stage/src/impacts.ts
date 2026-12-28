import type { Rally } from "@vetro/court";
import { AdditiveBlending, type Camera, Group, Mesh, PlaneGeometry, ShaderMaterial } from "three";

const SHOWN = 0.24;
const fragment = /* glsl */ `
  uniform float age;
  uniform float force;
  varying vec2 at;
  void main() {
    float far = length(at) * 2.0;
    float front = 0.25 + 0.7 * sqrt(age);
    float ring = smoothstep(0.1, 0.0, abs(far - front)) * (1.0 - age);
    float turn = atan(at.y, at.x);
    // Hard shots throw rays, soft ones only make a ring.
    float rays = pow(abs(sin(turn * 5.0)), 18.0) * smoothstep(front + 0.05, front - 0.3, far) * smoothstep(0.12, 0.3, far) * force;
    float core = smoothstep(0.4, 0.0, far) * (1.0 - age) * 0.8;
    float light = (ring * 0.7 + rays + core) * (1.0 - age);
    gl_FragColor = vec4(mix(vec3(1.0, 0.98, 0.75), vec3(1.0, 0.75, 0.4), force * far) * light, 1.0);
    #include <colorspace_fragment>
  }
`;

/** A short light where a racket meets the ball. */
export function createImpacts() {
  const group = new Group();
  const lights = [0, 1].map(() => {
    const uniforms = { age: { value: 1 }, force: { value: 0 } };
    const material = new ShaderMaterial({
      uniforms, fragmentShader: fragment, transparent: true, depthWrite: false, blending: AdditiveBlending,
      vertexShader: "varying vec2 at; void main() { at = uv - 0.5; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
    });
    const part = new Mesh(new PlaneGeometry(1, 1), material);
    group.add(part);
    return { part, uniforms };
  });
  return {
    group,
    update(rally: Rally, time: number, camera: Camera) {
      const recent = rally.contacts.filter(({ at }) => at <= time && time - at < SHOWN).slice(-lights.length);
      lights.forEach(({ part, uniforms }, i) => {
        const hit = recent[i];
        part.visible = Boolean(hit);
        if (!hit) return;
        const force = Math.min(1, Math.max(0, (hit.speed - 45) / 55));
        uniforms.age.value = (time - hit.at) / SHOWN;
        uniforms.force.value = force;
        part.position.set(hit.spot.x, hit.spot.y, hit.spot.z);
        part.quaternion.copy(camera.quaternion);
        part.scale.setScalar(0.65 + force * 1.1);
      });
    },
  };
}
