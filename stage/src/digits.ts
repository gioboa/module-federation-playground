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

function paint(text: string) {
  const canvas = Object.assign(document.createElement("canvas"), { width: 1024, height: 640 });
  const pen = canvas.getContext("2d")!;
  pen.fillStyle = "#fff";
  pen.textAlign = "center";
  pen.fontStretch = "expanded";
  pen.font = '800 640px "Archivo Variable", sans-serif';
  const box = pen.measureText(text);
  const width = box.actualBoundingBoxLeft + box.actualBoundingBoxRight;
  const height = box.actualBoundingBoxAscent + box.actualBoundingBoxDescent;
  // Every number fills the same height, and a wide one is only squeezed when it has to be.
  const tall = 600 / height;
  pen.translate(512, 620);
  pen.scale(Math.min(tall, 1000 / width), tall);
  pen.fillText(text, (box.actualBoundingBoxLeft - box.actualBoundingBoxRight) / 2, -box.actualBoundingBoxDescent);
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}
