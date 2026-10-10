import { cinema, clock, type Film, type Print, RATIO } from "@controcampo/projector";
import { loadTitles } from "./films.ts";

export type GateState = "loading" | "running" | "missing";

const calm = matchMedia("(prefers-reduced-motion: reduce)");
const WIDEST = 1920;

/** The gate of the projector: it holds one picture, and pulls the next one in as a strip of film. */
export function createGate(gate: HTMLElement, tell: (state: GateState) => void) {
  let now: { film: Film; canvas: HTMLCanvasElement; print: Print } | undefined;
  let visit = 0;
  let detail = 1;
  let slow = 0;
  let before = 0;

  function size(canvas: HTMLCanvasElement) {
    const width = Math.round(Math.min(WIDEST, gate.clientWidth * Math.min(devicePixelRatio, 2)) * detail);
    const height = Math.round(width / RATIO);
    if (!width || (canvas.width === width && canvas.height === height)) return;
    canvas.width = width;
    canvas.height = height;
  }

  const redraw = () => {
    if (!now) return;
    size(now.canvas);
    now.print.draw(clock.seconds);
  };

  /** Fewer pixels for computers that cannot keep up. */
  function keepUp() {
    const at = performance.now();
    slow = slow * 0.94 + (before && at - before > 34 && at - before < 1000 ? 0.06 : 0);
    before = at;
    if (slow < 0.8 || detail <= 0.4) return;
    detail *= 0.7;
    slow = 0;
    redraw();
  }

  const leave = clock.watch((seconds) => {
    now?.print.draw(seconds);
    if (clock.playing) keepUp();
  });
  const resizing = new ResizeObserver(redraw);
  resizing.observe(gate);

  async function show(film: Film, down: boolean) {
    const mine = ++visit;
    tell("loading");
    try {
      const titles = await loadTitles(film.id);
      if (mine !== visit) return;
      const canvas = document.createElement("canvas");
      canvas.setAttribute("aria-hidden", "true");
      size(canvas);
      const print = titles.print(canvas);
      const old = now;
      now = { film, canvas, print };
      cinema.picture = canvas;
      clock.load(titles.seconds, calm.matches ? film.still : 0);
      if (!calm.matches) clock.play();
      gate.append(canvas);
      tell("running");
      if (old) await pull(old.canvas, canvas, down);
      old?.print.dispose();
      old?.canvas.remove();
    } catch (error) {
      console.error(error);
      if (mine === visit) tell("missing");
    }
  }

  /** One frame further, a little too far, and back into place. */
  function pull(old: HTMLElement, next: HTMLElement, down: boolean) {
    if (calm.matches) return;
    const way = down ? -1 : 1;
    const at = (part: number) => `translateY(${way * part * 104}%)`;
    const timing = { duration: 640, easing: "linear", fill: "both" } as const;
    const steps = [0, 0.03, 0.42, 1.035, 0.988, 1.004, 1];
    const offsets = [0, 0.14, 0.34, 0.56, 0.74, 0.88, 1];
    old.animate(steps.map((part, i) => ({ transform: at(part), offset: offsets[i] })), timing);
    return next.animate(steps.map((part, i) => ({ transform: at(part - 1), offset: offsets[i] })), timing).finished;
  }

  return {
    show,
    dispose() {
      visit++;
      leave();
      resizing.disconnect();
      now?.print.dispose();
      now?.canvas.remove();
      now = undefined;
    },
  };
}
