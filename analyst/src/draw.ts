import { ballAt, GRAVITY, LABELS, type Rally } from "@vetro/court";

const YELLOW = "#e6f531";
/** A rally fills the width after this many seconds, then the line gets denser. */
const SHORTEST = 14;
const EDGE = 12;

/** Metres at the top of the picture. It makes room for a lob, slowly. */
let ceiling = 4;

/** The seconds from the serve to the end, or to now. */
export function spanOf(rally: Rally, live: number) {
  const start = rally.toss.at(-1)!.end;
  const end = Math.max(start, Math.min(live, rally.decided ?? Infinity));
  return { start, end, scale: Math.max(SHORTEST, end - start) };
}

/** The height of the ball from the first hit to the last, as one line. */
export function draw(canvas: HTMLCanvasElement, rally: Rally, time: number, live: number) {
  const { clientWidth: width, clientHeight: height } = canvas;
  const dense = Math.min(devicePixelRatio, 2);
  if (canvas.width !== Math.round(width * dense) || canvas.height !== Math.round(height * dense)) {
    canvas.width = Math.round(width * dense);
    canvas.height = Math.round(height * dense);
  }
  const pen = canvas.getContext("2d")!;
  pen.setTransform(dense, 0, 0, dense, 0, 0);
  pen.clearRect(0, 0, width, height);

  const { start, end, scale } = spanOf(rally, live);
  const ground = height - 12;
  const highest = Math.max(4, ...rally.contacts.flatMap(({ flight, until }) =>
    flight.arcs.filter((arc) => arc.start < until && arc.start < end).map(({ from, speed }) => from.y + Math.max(0, speed.y) ** 2 / (2 * GRAVITY)),
  ));
  ceiling += (highest - ceiling) * 0.12;
  const toX = (at: number) => EDGE + ((at - start) / scale) * (width - EDGE * 2);
  const toY = (metres: number) => ground - (Math.min(metres, ceiling) / ceiling) * (ground - 22);

  pen.fillStyle = "rgb(255 255 255 / .35)";
  pen.fillRect(EDGE, ground, width - EDGE * 2, 1);

  const line = (from: number, to: number, color: string, thick: number) => {
    pen.beginPath();
    for (const { at, until, flight } of rally.contacts) {
      const last = Math.min(until, to, end);
      // One point for every pixel and a half is enough.
      const step = Math.max(0.012, (scale / width) * 1.5);
      for (let t = Math.max(at, from); t < last; t += step) pen.lineTo(toX(t), toY(ballAt(flight, t).y));
      if (last > Math.max(at, from)) pen.lineTo(toX(last), toY(ballAt(flight, last).y));
    }
    pen.strokeStyle = color;
    pen.lineWidth = thick;
    pen.lineJoin = "round";
    pen.stroke();
  };
  line(time, Infinity, "rgb(255 255 255 / .4)", 1.5);
  line(-Infinity, time, YELLOW, 2);

  pen.font = '500 12px "Archivo Variable", sans-serif';
  pen.textAlign = "center";
  // Letters cut through the line instead of getting lost in it.
  const turf = getComputedStyle(canvas).getPropertyValue("--turf");
  let free = -Infinity;
  for (const { at, until, spot, place, shot, flight } of rally.contacts) {
    if (at > end) break;
    const x = toX(at);
    const y = toY(spot.y);
    pen.globalAlpha = at <= time ? 1 : 0.45;
    pen.beginPath();
    pen.arc(x, y, 4, 0, Math.PI * 2);
    pen.fillStyle = place < 2 ? "#fff" : "#0c1430";
    pen.fill();
    for (const touch of flight.touches) {
      if (touch.what !== "glass" || touch.at > Math.min(until, end)) continue;
      pen.fillStyle = "rgb(255 255 255 / .7)";
      pen.fillRect(toX(touch.at) - 0.75, toY(touch.spot.y) - 6, 1.5, 12);
    }
    const label = LABELS[shot];
    const wide = pen.measureText(label).width;
    const left = Math.min(Math.max(x - wide / 2, EDGE), width - EDGE - wide);
    if (left > free + 10) {
      const above = Math.max(12, y - 11);
      pen.strokeStyle = turf;
      pen.lineWidth = 4;
      pen.strokeText(label, left + wide / 2, above);
      pen.fillStyle = "#fff";
      pen.fillText(label, left + wide / 2, above);
      free = left + wide;
    }
  }
  pen.globalAlpha = 1;

  const head = Math.min(Math.max(time, start), end);
  const contact = rally.contacts.findLast(({ at }) => at <= head);
  if (!contact) return;
  pen.fillStyle = "rgb(255 255 255 / .5)";
  pen.fillRect(toX(head) - 0.5, 14, 1, ground - 14);
  pen.beginPath();
  pen.arc(toX(head), toY(ballAt(contact.flight, head).y), 5, 0, Math.PI * 2);
  pen.fillStyle = YELLOW;
  pen.fill();
}
