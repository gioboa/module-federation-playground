import { ease, font, HEIGHT, noise, pulse, random, scope, span, type Titles, WIDTH } from "@controcampo/projector";
import jost from "@fontsource-variable/jost/files/jost-latin-wght-normal.woff2?url";

const DARK = "#1b1712";
const FAMILY = "Polvere Jost";
const GRAINS = 5200;
const LENS = { x: WIDTH + 120, y: 180 };

interface Grain {
  /** Where it floats in the beam. */
  far: number;
  side: number;
  /** Where it belongs in the name. */
  x: number;
  y: number;
  size: number;
  late: number;
  seed: number;
}

let grains: Grain[] | undefined;

export const titles: Titles = {
  seconds: 24,
  prepare: () => font(FAMILY, jost, "100 900"),
  print(canvas) {
    return { draw: (seconds) => draw(canvas, seconds), dispose() {} };
  },
};

/** Writes the name once, and gives every grain a place in it. */
function settle() {
  const sheet = Object.assign(document.createElement("canvas"), { width: 1195, height: 500 });
  const pen = sheet.getContext("2d", { willReadFrequently: true })!;
  pen.textAlign = "center";
  pen.textBaseline = "middle";
  pen.font = `500 270px "${FAMILY}", sans-serif`;
  pen.letterSpacing = "26px";
  pen.fillText("POLVERE", 610, 262);
  const { data } = pen.getImageData(0, 0, sheet.width, sheet.height);
  const dice = random(9);
  const inside: [number, number][] = [];
  for (let y = 0; y < sheet.height; y += 2) {
    for (let x = 0; x < sheet.width; x += 2) if (data[(y * sheet.width + x) * 4 + 3] > 128) inside.push([x * 2, y * 2]);
  }
  return Array.from({ length: GRAINS }, (): Grain => {
    const [x, y] = inside[Math.floor(dice() * inside.length)] ?? [WIDTH / 2, HEIGHT / 2];
    return { far: dice(), side: dice() * 2 - 1, x: x + dice() * 4, y: y + dice() * 4, size: 1.6 + dice() ** 3 * 6, late: dice(), seed: dice() * 99 };
  });
}

function draw(canvas: HTMLCanvasElement, time: number) {
  const pen = scope(canvas, DARK);
  grains ??= settle();
  const light = pulse(time, 0, 24, 1.2);
  beam(pen, time, light);

  pen.fillStyle = "#f6e7c8";
  for (const { far, side, x, y, size, late, seed } of grains) {
    const gather = ease.both(span(time, 7 + late * 3.4, 11 + late * 3.4));
    const scatter = ease.in(span(time, 18.6 + (x / WIDTH) * 1.9 + late * 0.5, 22 + (x / WIDTH) * 1.9));
    // Along the beam, which gets wider away from the lens.
    const drift = (far + time * 0.008) % 1;
    const bx = LENS.x - drift * (WIDTH + 260) + noise(time * 0.5, seed) * 40;
    const by = LENS.y + drift * 430 + side * (30 + drift * 430) + noise(time * 0.4, seed + 5) * 34;
    const wind = scatter * (900 + late * 900);
    const px = bx + (x - bx) * gather + noise(time * 1.4, seed) * 3 - wind;
    const py = by + (y - by) * gather + noise(time * 1.2, seed + 9) * 3 + noise(time, seed) * scatter * 260 - scatter * 130;
    const inBeam = 1 - Math.abs(side) ** 4;
    pen.globalAlpha = light * (0.25 + 0.5 * inBeam + gather * 0.35) * (1 - scatter) * (0.65 + 0.35 * noise(time * 2, seed + 3));
    if (pen.globalAlpha < 0.02) continue;
    const grown = size * (1 - gather * 0.25);
    pen.fillRect(px - grown / 2, py - grown / 2, grown, grown);
  }
  pen.globalAlpha = 1;
  credit(pen, "un film di Nicola Sarti", pulse(time, 1.4, 4.4));
  credit(pen, "con Anselmo Berti", pulse(time, 4.6, 7.4));
}

function beam(pen: CanvasRenderingContext2D, time: number, light: number) {
  // A lamp is never quite steady.
  const lamp = light * (0.2 + 0.018 * noise(time * 9, 2));
  const glow = pen.createLinearGradient(LENS.x, 0, -160, 0);
  glow.addColorStop(0, `rgb(255 232 190 / ${lamp * 1.5})`);
  glow.addColorStop(1, `rgb(255 232 190 / ${lamp * 0.28})`);
  pen.fillStyle = glow;
  pen.beginPath();
  pen.moveTo(LENS.x, LENS.y - 26);
  pen.lineTo(-160, 180);
  pen.lineTo(-160, 1050);
  pen.lineTo(LENS.x, LENS.y + 26);
  pen.fill();
}

function credit(pen: CanvasRenderingContext2D, words: string, seen: number) {
  if (!seen) return;
  pen.globalAlpha = seen;
  pen.fillStyle = "#f6e7c8";
  pen.textAlign = "left";
  pen.textBaseline = "alphabetic";
  pen.font = `400 62px "${FAMILY}", sans-serif`;
  pen.fillText(words, 170, 210);
  pen.globalAlpha = 1;
}
