import { CanvasTexture, CylinderGeometry, DoubleSide, Group, Mesh, MeshBasicMaterial, SRGBColorSpace } from "three";
import { lerp } from "@colossi/arena";

/** The giant's name on a ring of letters. It circles the giant, then becomes the edge of the arena. */
export function createBanner(anisotropy: number) {
  const canvas = Object.assign(document.createElement("canvas"), { width: 4096, height: 256 });
  const pen = canvas.getContext("2d")!;
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = anisotropy;
  const material = new MeshBasicMaterial({ map: texture, transparent: true, side: DoubleSide, alphaTest: 0.35 });
  const ring = new Mesh(new CylinderGeometry(1, 1, 1, 128, 1, true), material);
  const group = new Group();
  group.add(ring);
  let size = 0;
  let swing = 0;

  return {
    group,
    write(name: string, color: string) {
      pen.clearRect(0, 0, canvas.width, canvas.height);
      pen.font = `210px "Bowlby One", Impact, sans-serif`;
      pen.textBaseline = "middle";
      pen.fillStyle = color;
      const word = `${name.toUpperCase()} ★ `;
      // A whole number of words, stretched to close the ring without a seam.
      const width = pen.measureText(word).width;
      const count = Math.max(1, Math.round(canvas.width / width));
      pen.save();
      pen.scale(canvas.width / (width * count), 1);
      for (let i = 0; i < count; i++) pen.fillText(word, i * width, canvas.height / 2 + 8);
      pen.restore();
      texture.needsUpdate = true;
      size = 0;
      swing = 5;
    },
    update(dt: number, time: number, fighting: number) {
      size = lerp(size, 1, 1 - Math.exp(-dt * 5));
      swing *= Math.exp(-dt * 2.5);
      const far = lerp(5.4, 12.6, fighting) * size;
      ring.scale.set(far, lerp(1.7, 2.6, fighting) * size, far);
      ring.rotation.y -= dt * (0.25 + swing);
      group.position.y = lerp(2.7, 1.1, fighting);
      group.rotation.set(lerp(0.2, 0, fighting), 0, lerp(-0.13 + Math.sin(time * 0.7) * 0.05, 0, fighting));
    },
  };
}
