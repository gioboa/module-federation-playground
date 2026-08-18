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
