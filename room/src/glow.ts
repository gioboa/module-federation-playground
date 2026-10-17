import { Color } from "three";

const WIDE = 8;
const HIGH = 4;

/** The average colour of the picture, which is the colour of the light that it throws into the room. */
export function createGlow() {
  const sheet = Object.assign(document.createElement("canvas"), { width: WIDE, height: HIGH });
  const pen = sheet.getContext("2d", { willReadFrequently: true })!;
  const color = new Color("#ffffff");
  const target = new Color("#ffffff");
  let turn = 0;

  return {
    color,
    measure(picture: HTMLCanvasElement | undefined) {
      if (picture?.width && turn++ % 4 === 0) {
        pen.drawImage(picture, 0, 0, WIDE, HIGH);
        const { data } = pen.getImageData(0, 0, WIDE, HIGH);
        let [r, g, b] = [0, 0, 0];
        for (let i = 0; i < data.length; i += 4) {
          r += data[i];
          g += data[i + 1];
          b += data[i + 2];
        }
        const all = WIDE * HIGH * 255;
        target.setRGB(r / all, g / all, b / all, "srgb");
      }
      color.lerp(target, 0.2);
    },
  };
}
