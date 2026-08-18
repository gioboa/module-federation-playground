import { Color, DynamicDrawUsage, InstancedBufferAttribute, InstancedBufferGeometry, Mesh, PlaneGeometry, ShaderMaterial } from "three";

/** One round thing that flies over the floor. */
export interface Flyer {
  x: number;
  z: number;
  angle: number;
  speed: number;
  size: number;
  age: number;
  color: Color;
}

/** Draws thousands of flyers in one call, as discs that always face the camera. */
export function createSwarm(most: number, stretch = 0) {
  const geometry = new InstancedBufferGeometry();
  const { index, attributes } = new PlaneGeometry(1, 1);
  geometry.setIndex(index);
  geometry.setAttribute("position", attributes.position);
  const place = new InstancedBufferAttribute(new Float32Array(most * 4), 4).setUsage(DynamicDrawUsage);
  const tint = new InstancedBufferAttribute(new Float32Array(most * 3), 3).setUsage(DynamicDrawUsage);
  geometry.setAttribute("aPlace", place);
  geometry.setAttribute("aTint", tint);
  geometry.instanceCount = 0;

  const material = new ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { uStretch: { value: stretch }, uInk: { value: new Color("#2a0a18") } },
    vertexShader: /* glsl */ `
      attribute vec4 aPlace; // x, z, size, angle
      attribute vec3 aTint;
      uniform float uStretch;
      varying vec2 vAt;
      varying vec3 vTint;
      void main() {
        vec4 centre = viewMatrix * vec4(aPlace.x, 0.7, aPlace.y, 1.0);
        vec2 way = normalize((viewMatrix * vec4(cos(aPlace.w), 0.0, sin(aPlace.w), 0.0)).xy + 0.0001);
        vAt = position.xy * 2.0 * vec2(1.0 + uStretch, 1.0);
        centre.xy += (way * vAt.x + vec2(-way.y, way.x) * vAt.y) * aPlace.z * 0.5;
        vTint = aTint;
        gl_Position = projectionMatrix * centre;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uStretch;
      uniform vec3 uInk;
      varying vec2 vAt;
      varying vec3 vTint;
      void main() {
        float far = length(vec2(max(abs(vAt.x) - uStretch, 0.0), vAt.y));
        float soft = fwidth(far) * 1.2;
        if (far > 1.0) discard;
        vec3 color = mix(uInk, vTint, 1.0 - smoothstep(0.86 - soft, 0.86, far));
        color = mix(color, vec3(1.0), 1.0 - smoothstep(0.5 - soft, 0.5, far));
        gl_FragColor = vec4(color, 1.0 - smoothstep(1.0 - soft, 1.0, far));
      }
    `,
  });
  const mesh = new Mesh(geometry, material);
  mesh.frustumCulled = false;
  mesh.renderOrder = 2;

  return {
    mesh,
    most,
    draw(flyers: readonly Flyer[]) {
      const count = Math.min(most, flyers.length);
      for (let i = 0; i < count; i++) {
        const { x, z, size, angle, age, color } = flyers[i];
        place.setXYZW(i, x, z, size * Math.min(1, 0.35 + age * 5), angle);
        tint.setXYZ(i, color.r, color.g, color.b);
      }
      geometry.instanceCount = count;
      place.needsUpdate = tint.needsUpdate = true;
    },
  };
}

/** Removes without keeping the order, which nobody needs. */
export function sweep<T>(list: T[], stays: (item: T) => boolean) {
  for (let i = list.length - 1; i >= 0; i--) {
    if (stays(list[i])) continue;
    list[i] = list[list.length - 1];
    list.pop();
  }
}
