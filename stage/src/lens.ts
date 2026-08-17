import { HalfFloatType, Mesh, OrthographicCamera, PlaneGeometry, type Camera, type Scene, ShaderMaterial, Vector2, Vector3, WebGLRenderTarget, type WebGLRenderer } from "three";

/** Draws the scene through a lens that bends around explosions and splits colours on a hit. */
export function createLens(renderer: WebGLRenderer) {
  const target = new WebGLRenderTarget(1, 1, { type: HalfFloatType, samples: 4 });
  const material = new ShaderMaterial({
    depthTest: false,
    uniforms: {
      uScene: { value: target.texture },
      uAspect: { value: 1 },
      uCentre: { value: new Vector2(0.5, 0.5) },
      uAge: { value: 9 },
      uPower: { value: 0 },
      uSplit: { value: 0 },
      uFlash: { value: 0 },
    },
    vertexShader: `varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`,
    fragmentShader: /* glsl */ `
      uniform sampler2D uScene;
      uniform float uAspect, uAge, uPower, uSplit, uFlash;
      uniform vec2 uCentre;
      varying vec2 vUv;
      void main() {
        vec2 away = (vUv - uCentre) * vec2(uAspect, 1.0);
        float far = length(away) + 0.0001;
        float ring = exp(-pow((far - uAge * 1.5) * 9.0, 2.0)) * uPower * exp(-uAge * 2.5);
        vec2 bend = away / far * ring * 0.09 / vec2(uAspect, 1.0);
        vec2 split = (vUv - 0.5) * uSplit * 0.05 + bend * 0.35;
        vec2 at = vUv - bend;
        vec3 color = vec3(
          texture2D(uScene, at + split).r,
          texture2D(uScene, at).g,
          texture2D(uScene, at - split).b
        );
        color = mix(color, vec3(1.0), clamp(uFlash + ring * 0.25, 0.0, 1.0));
        float corner = smoothstep(0.45, 1.05, length(vUv - 0.5) * 1.35);
        color *= 1.0 - corner * (0.16 + uSplit * 0.5);
        gl_FragColor = vec4(color, 1.0);
        #include <colorspace_fragment>
      }
    `,
  });
  const quad = new Mesh(new PlaneGeometry(2, 2), material);
  quad.frustumCulled = false;
  const eye = new OrthographicCamera();
  const { uniforms } = material;
  const spot = new Vector3();

  return {
    resize(width: number, height: number, ratio: number) {
      target.setSize(Math.round(width * ratio), Math.round(height * ratio));
      uniforms.uAspect.value = width / height;
    },
    /** A shock wave through the picture, from a place in the world. */
    burst(at: { x: number; y: number; z: number }, camera: Camera, power = 1) {
      spot.set(at.x, at.y, at.z).project(camera);
      uniforms.uCentre.value.set(spot.x / 2 + 0.5, spot.y / 2 + 0.5);
      uniforms.uAge.value = 0;
      uniforms.uPower.value = power;
    },
    hurt: () => (uniforms.uSplit.value = 1),
    flash: (strength: number) => (uniforms.uFlash.value = Math.max(uniforms.uFlash.value, strength)),
    update(dt: number) {
      uniforms.uAge.value += dt;
      uniforms.uSplit.value *= Math.exp(-dt * 5);
      uniforms.uFlash.value *= Math.exp(-dt * 6);
    },
    render(scene: Scene, camera: Camera) {
      renderer.setRenderTarget(target);
      renderer.render(scene, camera);
      renderer.setRenderTarget(null);
      renderer.render(quad, eye);
    },
  };
}
