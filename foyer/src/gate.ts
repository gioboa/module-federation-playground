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
