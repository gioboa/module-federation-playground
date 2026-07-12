import { clock, CLOSES, formatTime, OPENS } from "@bancarelle/market";
import { $ } from "./dom.ts";

/** Sky colours through the day: top, horizon and the light on the houses. */
const SKIES = [
  { at: OPENS, top: [126, 166, 214], low: [255, 206, 178], light: 0.8 },
  { at: 9 * 60, top: [94, 176, 232], low: [205, 234, 248], light: 0.95 },
  { at: 12 * 60, top: [46, 152, 226], low: [172, 222, 248], light: 1 },
  { at: CLOSES, top: [104, 160, 214], low: [255, 222, 164], light: 0.92 },
] as const;

const MS_PER_MINUTE = 2000;

export function startDay() {
  const slider = $<HTMLInputElement>("sun");
  const pause = $<HTMLButtonElement>("pause");
  let paused = false;

  function draw() {
    const now = clock.now();
    const time = formatTime(now);
    slider.value = String(now);
    slider.setAttribute("aria-valuetext", time);
    $("time").textContent = time;
    paint(document.documentElement.style, now);
  }

  slider.oninput = () => clock.set(slider.valueAsNumber);
  pause.onclick = () => {
    paused = !paused;
    pause.ariaPressed = String(paused);
  };
  slider.disabled = pause.disabled = false;
  clock.subscribe(draw);
  draw();
  setInterval(() => {
    if (!paused && !document.hidden && !slider.matches(":active")) clock.set(clock.now() + 1);
  }, MS_PER_MINUTE);
}
