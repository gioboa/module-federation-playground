import { Color } from "three";

/** Colour stops by hour of the day. */
const SKY: [hour: number, sky: string, sun: string, night: number][] = [
  [0, "#111c2b", "#7f9ccc", 1],
  [5, "#22324a", "#8fa6cf", 1],
  [7, "#e3a27c", "#ffbf8a", 0.35],
  [9, "#b9cfd8", "#fff0da", 0],
  [16, "#b4ccd6", "#fff3e0", 0],
  [18, "#dd8d63", "#ffab6e", 0.45],
  [20, "#2a3350", "#8c9ccb", 1],
  [24, "#111c2b", "#7f9ccc", 1],
];

export function skyAt(hour: number) {
  const next = Math.max(1, SKY.findIndex(([at]) => at >= hour));
  const [from, sky, sun, night] = SKY[next - 1];
  const [to, nextSky, nextSun, nextNight] = SKY[next];
  const t = (hour - from) / (to - from);
  return {
    sky: new Color(sky).lerp(new Color(nextSky), t),
    sun: new Color(sun).lerp(new Color(nextSun), t),
    night: night + (nextNight - night) * t,
    /** Height of the light, 0 at the horizon. */
    height: Math.max(0.25, Math.sin(((hour - 6) / 12) * Math.PI)),
  };
}
