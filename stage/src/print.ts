import type { Kit } from "@vetro/court";
import { CanvasTexture, SRGBColorSpace } from "three";

const FONT = '"Archivo Variable", sans-serif';

function print(width: number, height: number, paint: (pen: CanvasRenderingContext2D) => void) {
  const canvas = Object.assign(document.createElement("canvas"), { width, height });
  const pen = canvas.getContext("2d")!;
  pen.textAlign = "center";
  pen.textBaseline = "middle";
  paint(pen);
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

/** Writes on one line, as large as allowed. */
function write(pen: CanvasRenderingContext2D, text: string, x: number, y: number, width: number, size: number) {
  pen.font = `800 ${size}px ${FONT}`;
  const share = Math.min(1, width / Math.max(1, pen.measureText(text).width));
  pen.font = `800 ${size * share}px ${FONT}`;
  pen.fillText(text, x, y);
}

/** Goes once around the body: the back is in the middle, the front at both ends. */
export const printShirt = ({ shirt, trim, racket }: Kit, name: string) =>
  print(1024, 832, (pen) => {
    pen.fillStyle = shirt;
    pen.fillRect(0, 0, 1024, 832);
    pen.fillStyle = trim;
    // The sides and the collar.
    pen.fillRect(236, 0, 40, 832);
    pen.fillRect(748, 0, 40, 832);
    pen.fillRect(0, 0, 1024, 150);
    write(pen, name.toUpperCase(), 512, 330, 360, 130);
    write(pen, racket.brand, 512, 470, 260, 62);
    for (const x of [0, 1024]) write(pen, racket.brand, x, 360, 360, 92);
  });

export const printRacket = ({ brand, ink }: Kit["racket"]) =>
  print(512, 582, (pen) => {
    pen.strokeStyle = pen.fillStyle = ink;
    pen.lineWidth = 12;
    pen.beginPath();
    pen.ellipse(256, 291, 262, 308, 0, 0, Math.PI * 2);
    pen.stroke();
    write(pen, brand, 256, 480, 330, 104);
  });

/** Widely spaced letters for the wall behind the court. */
export const printSign = (text: string) =>
  print(2048, 194, (pen) => {
    pen.fillStyle = "#ffffff";
    pen.fontStretch = "expanded";
    pen.letterSpacing = "46px";
    pen.font = `700 112px ${FONT}`;
    pen.fillText(text, 1024 + 23, 102);
  });

/** Felt, a seam above and below, and the name of the maker on two sides. */
/** Without a brand it is only felt and seam, for a ball that spins. */
export const printBall = (color: string, brand?: string) =>
  print(1024, 512, (pen) => {
    pen.fillStyle = color;
    pen.fillRect(0, 0, 1024, 512);
    pen.strokeStyle = "#ffffff";
    pen.lineWidth = 16;
    for (const side of [-1, 1]) {
      pen.beginPath();
      for (let x = 0; x <= 1024; x += 8) pen.lineTo(x, 256 + side * (125 + Math.cos((x / 1024) * Math.PI * 4) * 35));
      pen.stroke();
    }
    if (!brand) return;
    pen.fillStyle = "#15171c";
    for (const x of [256, 768]) write(pen, brand, x, 256, 330, 130);
  });
