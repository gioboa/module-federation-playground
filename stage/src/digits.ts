import { CanvasTexture, Group, Mesh, PlaneGeometry, ShaderMaterial, SRGBColorSpace } from "three";

const fragment = /* glsl */ `
  uniform sampler2D before;
  uniform sampler2D after;
  uniform float turned;
  uniform float strength;
  varying vec2 at;
  void main() {
    float edge = turned * 1.2 - 0.1;
    float swap = smoothstep(edge + 0.08, edge - 0.08, 1.0 - at.y);
    float ink = mix(texture2D(before, at).a, texture2D(after, at).a, swap);
    float shine = smoothstep(0.1, 0.0, abs(1.0 - at.y - edge)) * step(turned, 0.999);
    gl_FragColor = vec4(vec3(1.0), ink * min(1.0, strength + shine * 0.5));
    #include <colorspace_fragment>
  }
`;
const vertex = /* glsl */ `
  varying vec2 at;
  void main() {
    at = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;
