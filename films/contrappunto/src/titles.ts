import { ease, font, HEIGHT, pulse, scope, span, type Titles, WIDTH } from "@controcampo/projector";
import anton from "@fontsource/anton/files/anton-latin-400-normal.woff2";

const BLUE = "#2540d8";
const WHITE = "#f7f8ff";
const INK = "#0d1240";
const FAMILY = "Contrappunto Anton";

const NAME = "CONTRAPPUNTO";
const BARS = NAME.length;
const WIDE = WIDTH / BARS;
/** Seconds between two chords. */
const BEAT = 1.25;

/** How far each bar reaches, chord by chord. The upper voice comes from above, the lower from below. */
const UPPER = [
  [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  [0.8, 0, 0.55, 0, 0.3, 0, 0, 0, 0, 0, 0, 0],
  [0.45, 0, 0.8, 0, 0.6, 0, 0.35, 0, 0, 0, 0, 0],
  [0.2, 0, 0.35, 0, 0.75, 0, 0.6, 0, 0.45, 0, 0.3, 0],
  [0, 0, 0, 0, 0.3, 0, 0.8, 0, 0.62, 0, 0.44, 0],
  [0.62, 0, 0.44, 0, 0.26, 0, 0, 0, 0.3, 0, 0.8, 0],
  [0.3, 0, 0.3, 0, 0.3, 0, 0.3, 0, 0.3, 0, 0.3, 0],
  [0.7, 0, 0.6, 0, 0.5, 0, 0.5, 0, 0.6, 0, 0.7, 0],
  [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
];
const LOWER = [
  [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  [0, 0, 0, 0, 0, 0, 0, 0.3, 0, 0.55, 0, 0.8],
  [0, 0.3, 0, 0.18, 0, 0, 0, 0, 0, 0.8, 0, 0.5],
  [0, 0.62, 0, 0.45, 0, 0.18, 0, 0.18, 0, 0.3, 0, 0.55],
  [0, 0.8, 0, 0.62, 0, 0.44, 0, 0.12, 0, 0, 0, 0.3],
  [0, 0.3, 0, 0.45, 0, 0.6, 0, 0.75, 0, 0.45, 0, 0.12],
  [0, 0.62, 0, 0.62, 0, 0.62, 0, 0.62, 0, 0.62, 0, 0.62],
  [0, 0.2, 0, 0.3, 0, 0.4, 0, 0.4, 0, 0.3, 0, 0.2],
  [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
];

const CREDITS = [
  { from: 1.4, to: 4.1, bar: 6, role: "un film di", name: "Ettore Vanni", y: 480 },
  { from: 4.2, to: 6.6, bar: 0, role: "con", name: "Sofia Lauri", y: 860 },
  { from: 6.8, to: 9.2, bar: 8, role: "pianoforte", name: "Mirko Zanetti", y: 780 },
];

export const titles: Titles = {
  seconds: 24,
  prepare: () => font(FAMILY, anton),
  print(canvas) {
    return { draw: (seconds) => draw(canvas, seconds), dispose() {} };
  },
};

/** Moves from chord to chord. Each bar starts a little after its neighbour. */
function reach(chords: number[][], bar: number, time: number) {
  const now = (time - 0.5) / BEAT - bar * 0.035;
  const chord = Math.max(0, Math.min(chords.length - 2, Math.floor(now)));
  const part = ease.glide(span(now - chord, 0, 0.72));
  return chords[chord][bar] + (chords[chord + 1][bar] - chords[chord][bar]) * part;
}

function draw(canvas: HTMLCanvasElement, time: number) {
  const pen = scope(canvas, BLUE);
  for (let bar = 0; bar < BARS; bar++) {
    const x = bar * WIDE;
    pen.fillStyle = WHITE;
    pen.fillRect(x, 0, WIDE + 0.5, reach(UPPER, bar, time) * HEIGHT);
    pen.fillStyle = INK;
    const low = reach(LOWER, bar, time) * HEIGHT;
    pen.fillRect(x, HEIGHT - low, WIDE + 0.5, low);
  }
  for (const credit of CREDITS) {
    words(pen, credit, time, WHITE);
    // Over the white bars the words are dark.
    pen.save();
    pen.beginPath();
    for (let bar = 0; bar < BARS; bar++) pen.rect(bar * WIDE, 0, WIDE + 0.5, reach(UPPER, bar, time) * HEIGHT);
    pen.clip();
    words(pen, credit, time, INK);
    pen.restore();
  }
  if (time > 10.6) name(pen, time);
}

function words(pen: CanvasRenderingContext2D, { from, to, bar, role, name, y }: (typeof CREDITS)[number], time: number, color: string) {
  const seen = pulse(time, from, to, 0.35);
  if (!seen) return;
  pen.globalAlpha = seen;
  pen.fillStyle = color;
  pen.textAlign = "left";
  pen.textBaseline = "alphabetic";
  pen.font = `400 40px "${FAMILY}", sans-serif`;
  pen.fillText(role, bar * WIDE + 26, y - 104);
  pen.font = `400 92px "${FAMILY}", sans-serif`;
  pen.fillText(name, bar * WIDE + 26, y);
  pen.globalAlpha = 1;
}

/** Twelve bars for twelve letters. They cross, and for a moment they agree. */
function name(pen: CanvasRenderingContext2D, time: number) {
  pen.textAlign = "center";
  pen.textBaseline = "alphabetic";
  pen.font = `400 420px "${FAMILY}", sans-serif`;
  for (let bar = 0; bar < BARS; bar++) {
    const x = bar * WIDE;
    const down = bar % 2 === 0;
    const from = down ? -1 : 1;
    const wait = Math.abs(bar - 5.5) * 0.1;
    const come = ease.glide(span(time, 10.8 + wait, 13.4 + wait));
    const voice = Math.sin((time - 13) * 1.7 + bar * 0.9) * 46 * pulse(time, 13, 17.4, 1.2);
    const go = ease.in(span(time, 21.4 + wait, 22.9 + wait));
    const y = from * (1 - come) * HEIGHT + voice - from * go * HEIGHT;
    pen.save();
    pen.beginPath();
    pen.rect(x, 0, WIDE + 0.5, HEIGHT);
    pen.clip();
    pen.fillStyle = down ? WHITE : INK;
    // A little longer than the picture, so that no edge shows while it sings.
    pen.fillRect(x, y - 60 * come, WIDE + 0.5, HEIGHT + 120 * come);
    // The colour of the bar behind shows while a neighbour sings.
    pen.fillStyle = down ? INK : WHITE;
    pen.fillText(NAME[bar], x + WIDE / 2, y + 672);
    pen.restore();
  }
}
