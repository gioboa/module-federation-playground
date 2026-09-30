import { ease, font, HEIGHT, pulse, scope, span, type Titles, WIDTH } from "@controcampo/projector";
import bodoni from "@fontsource-variable/bodoni-moda/files/bodoni-moda-latin-wght-normal.woff2?url";

const SAND = "#f4b13d";
const DUSK = "#2a1a4a";
const SUN = "#fff6e0";
const FAMILY = "Meridiana Bodoni";

/** The foot of the pointer, and where its shadow starts and ends its day. */
const FOOT = { x: WIDTH / 2, y: 760 };
const DAWN = Math.PI * 1.06;
const EVENING = Math.PI * 1.94;

const HOURS = [
  { at: 0.2, role: "un film di", name: "Livia Morandi" },
  { at: 0.5, role: "con", name: "Ilde Arrighi" },
  { at: 0.8, role: "fotografia", name: "Carlo Venier" },
];

export const titles: Titles = {
  seconds: 24,
  prepare: () => font(FAMILY, bodoni, "400 900"),
  print(canvas) {
    return { draw: (seconds) => draw(canvas, seconds), dispose() {} };
  },
};

function draw(canvas: HTMLCanvasElement, time: number) {
  const pen = scope(canvas, SAND);
  const day = ease.both(span(time, 0.5, 15.5)) * 0.9 + span(time, 0.5, 15.5) * 0.1;
  const angle = DAWN + (EVENING - DAWN) * day;
  const night = ease.both(span(time, 14.6, 17.6));

  dial(pen, time, angle);
  shadow(pen, angle, day, night);
  credits(pen, day, night);
  pointer(pen, time, night);
  if (night > 0) sunset(pen, time, night);
}

/** Hour lines, drawn from the middle outwards at the start. */
function dial(pen: CanvasRenderingContext2D, time: number, angle: number) {
  pen.strokeStyle = DUSK;
  for (let i = 0; i <= 48; i++) {
    const at = Math.PI + (i / 48) * Math.PI;
    const long = i % 4 === 0;
    const grown = ease.out(span(time, i * 0.02, 1.4 + i * 0.02));
    // Lines wake up when the shadow is near.
    const near = Math.max(0, 1 - Math.abs(at - angle) * 5);
    const from = 640 - near * 60;
    const to = from + (long ? 74 : 30) * grown + near * 60;
    pen.lineWidth = long ? 5 : 2;
    pen.beginPath();
    pen.moveTo(FOOT.x + Math.cos(at) * from, FOOT.y + Math.sin(at) * from);
    pen.lineTo(FOOT.x + Math.cos(at) * to, FOOT.y + Math.sin(at) * to);
    pen.stroke();
  }
}

/** Long in the morning, short at noon, then so wide that it is night. */
function shadow(pen: CanvasRenderingContext2D, angle: number, day: number, night: number) {
  const long = 620 + Math.abs(day - 0.5) ** 1.5 * 3400;
  const half = 0.075 + night * Math.PI;
  pen.fillStyle = DUSK;
  pen.beginPath();
  pen.moveTo(FOOT.x, FOOT.y);
  pen.arc(FOOT.x, FOOT.y, long + night * 2400, angle - half, angle + half);
  pen.closePath();
  pen.fill();
}

function pointer(pen: CanvasRenderingContext2D, time: number, night: number) {
  const size = 58 * ease.out(span(time, 0, 0.9)) * (1 - night);
  pen.fillStyle = SUN;
  pen.beginPath();
  pen.arc(FOOT.x, FOOT.y, size, 0, Math.PI * 2);
  pen.fill();
}

function credits(pen: CanvasRenderingContext2D, day: number, night: number) {
  pen.textBaseline = "alphabetic";
  for (const { at, role, name } of HOURS) {
    const seen = pulse(day, at - 0.13, at + 0.17, 0.05) * (1 - night);
    if (seen <= 0) continue;
    // Always on the side that the shadow has not reached yet, or has just left.
    const left = at >= 0.5;
    const x = left ? 190 : WIDTH - 190;
    pen.textAlign = left ? "left" : "right";
    pen.globalAlpha = seen;
    pen.fillStyle = DUSK;
    pen.font = `400 38px "${FAMILY}", serif`;
    pen.fillText(role, x, 190);
    pen.font = `500 74px "${FAMILY}", serif`;
    pen.fillText(name, x, 268);
    pen.globalAlpha = 1;
  }
}

/** The sun goes down behind the name, and fills the picture for the next day. */
function sunset(pen: CanvasRenderingContext2D, time: number, night: number) {
  const horizon = 735;
  const again = ease.in(span(time, 22.4, 24));
  const down = ease.glide(span(time, 16.6, 21)) * 330;
  pen.save();
  pen.beginPath();
  pen.rect(0, 0, WIDTH, again > 0 ? HEIGHT : horizon);
  pen.clip();
  pen.globalAlpha = night;
  pen.fillStyle = SAND;
  pen.beginPath();
  pen.arc(WIDTH / 2, 420 + down * 0.95, 300 + again * 1700, 0, Math.PI * 2);
  pen.fill();
  pen.restore();

  const word = "MERIDIANA";
  const step = 226;
  const gone = 1 - span(time, 22.2, 22.9);
  pen.textAlign = "center";
  pen.font = `500 250px "${FAMILY}", serif`;
  [...word].forEach((letter, i) => {
    const come = ease.glide(span(time, 17 + Math.abs(i - 4) * 0.16, 19 + Math.abs(i - 4) * 0.16));
    pen.save();
    pen.beginPath();
    pen.rect(0, 0, WIDTH, horizon);
    pen.clip();
    pen.globalAlpha = gone;
    pen.fillStyle = SUN;
    pen.fillText(letter, WIDTH / 2 + (i - 4) * step, horizon - 14 + (1 - come) * 260);
    pen.restore();
  });
  const line = ease.both(span(time, 16.8, 18.6)) * gone;
  pen.globalAlpha = 1;
  pen.fillStyle = SUN;
  pen.fillRect(WIDTH / 2 - 1010 * line, horizon, 2020 * line, 5);
}
