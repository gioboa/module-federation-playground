import { ease, font, HEIGHT, pulse, scope, span, type Titles, WIDTH } from "@controcampo/projector";
import barlow from "@fontsource/barlow-condensed/files/barlow-condensed-latin-600-normal.woff2?url";
import { along, route } from "./route.ts";

const PAPER = "#f4f5f2";
const RED = "#d81e2c";
const INK = "#16181d";
const FAMILY = "Linea Barlow";

/** Stations are credits. The side says where the words go. */
const STATIONS = [
  { at: 0.05, side: "top", role: "", name: "Capolinea" },
  { at: 0.19, side: "right", role: "un film di", name: "Tommaso Greco" },
  { at: 0.36, side: "left", role: "con", name: "Dario Lenzi" },
  { at: 0.52, side: "bottom", role: "montaggio", name: "Ines Corvi" },
  { at: 0.7, side: "right", role: "musica", name: "Trio Scambio" },
  { at: 0.9, side: "bottom", role: "scritto con", name: "Marta Oriani" },
] as const;

/** Other lines of the network: x or y, and whether they run upright. */
const OTHERS = [
  [28, true], [55, true], [98, true], [-22, true], [38, false], [92, false], [132, false], [-8, false],
] as const;

export const titles: Titles = {
  seconds: 24,
  prepare: () => font(FAMILY, barlow, "600"),
  print(canvas) {
    return { draw: (seconds) => draw(canvas, seconds), dispose() {} };
  },
};

function draw(canvas: HTMLCanvasElement, time: number) {
  const pen = scope(canvas, PAPER);
  // The train leaves gently and brakes at the end.
  const trip = span(time, 0.4, 16);
  const ridden = ease.both(trip) * 0.45 + trip * 0.55;
  const far = ease.both(span(time, 15.4, 18.6));
  const zoom = 30 * (1 - far) + 4.35 * far;

  // The camera looks a little ahead of the train, then at the whole number.
  const head = along(ridden);
  const ahead = along(Math.min(1, ridden + 0.03));
  const centre = { x: -141.7, y: 60.5 };
  const x = (head.x + ahead.x) / 2 * (1 - far) + centre.x * far;
  const y = (head.y + ahead.y) / 2 * (1 - far) + centre.y * far;

  pen.save();
  pen.translate(WIDTH / 2, HEIGHT / 2);
  pen.scale(zoom, zoom);
  pen.translate(-x, -y);
  network(pen, far);
  line(pen, ridden, far);
  STATIONS.forEach((station) => stop(pen, station, ridden, far));
  if (trip < 1) train(pen, ridden);
  pen.restore();

  title(pen, time);
  const leave = ease.both(span(time, 22.8, 24));
  if (leave > 0) {
    pen.fillStyle = PAPER;
    pen.fillRect(0, 0, WIDTH * leave, HEIGHT);
  }
}

function network(pen: CanvasRenderingContext2D, far: number) {
  pen.globalAlpha = 1 - far;
  pen.strokeStyle = "#d3d6d1";
  pen.lineWidth = 1.6;
  for (const [at, upright] of OTHERS) {
    pen.beginPath();
    pen.moveTo(upright ? at : -200, upright ? -200 : at);
    pen.lineTo(upright ? at : 300, upright ? 300 : at);
    pen.stroke();
  }
  pen.globalAlpha = 1;
}

function line(pen: CanvasRenderingContext2D, ridden: number, far: number) {
  pen.strokeStyle = RED;
  pen.lineWidth = 4.2 + far * 13.3;
  pen.lineCap = far > 0.5 ? "butt" : "round";
  pen.lineJoin = "round";
  pen.beginPath();
  const count = Math.max(2, Math.round(ridden * route.length));
  for (let i = 0; i < count; i++) pen.lineTo(route[i].x, route[i].y);
  pen.stroke();
}

function train(pen: CanvasRenderingContext2D, ridden: number) {
  const { x, y } = along(ridden);
  pen.fillStyle = INK;
  pen.beginPath();
  pen.arc(x, y, 3.1, 0, Math.PI * 2);
  pen.fill();
}

function stop(pen: CanvasRenderingContext2D, { at, side, role, name }: (typeof STATIONS)[number], ridden: number, far: number) {
  const { x, y } = along(at);
  const come = ease.out(span(ridden, at - 0.012, at + 0.02)) * (1 - far);
  if (come <= 0) return;
  pen.fillStyle = PAPER;
  pen.strokeStyle = INK;
  pen.lineWidth = 1.1;
  pen.beginPath();
  pen.arc(x, y, 2.6 * come, 0, Math.PI * 2);
  pen.fill();
  pen.stroke();

  pen.globalAlpha = pulse(ridden, at - 0.02, at + 0.085, 0.02) * (1 - far);
  pen.fillStyle = INK;
  const shift = (1 - come) * 2;
  const place = { top: [0, -9.4], bottom: [0, 8], left: [-6 - shift, -6.8], right: [6 + shift, -0.8] }[side];
  pen.textAlign = side === "left" ? "right" : side === "right" ? "left" : "center";
  pen.textBaseline = "alphabetic";
  // Tiny fonts lose their spacing, so the words are written large and scaled down.
  pen.save();
  pen.translate(x + place[0], y + place[1]);
  pen.scale(0.02, 0.02);
  pen.font = `600 95px "${FAMILY}", sans-serif`;
  pen.fillText(role, 0, 0);
  pen.font = `600 210px "${FAMILY}", sans-serif`;
  pen.fillText(name, 0, 200);
  pen.restore();
  pen.globalAlpha = 1;
}

/** The word arrives letter by letter, to the left of its number. */
function title(pen: CanvasRenderingContext2D, time: number) {
  if (time < 17.4) return;
  pen.fillStyle = INK;
  pen.textAlign = "left";
  pen.textBaseline = "alphabetic";
  pen.font = `600 760px "${FAMILY}", sans-serif`;
  let x = 190;
  [..."LINEA"].forEach((letter, i) => {
    const come = ease.glide(span(time, 17.4 + i * 0.13, 19 + i * 0.13));
    pen.save();
    pen.beginPath();
    pen.rect(0, 200, WIDTH, 583);
    pen.clip();
    pen.fillText(letter, x, 780 + (1 - come) * 640);
    pen.restore();
    x += pen.measureText(letter).width + 8;
  });
}
