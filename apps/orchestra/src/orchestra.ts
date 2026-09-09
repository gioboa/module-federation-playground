import type { Theme } from "@colossi/arena";
import { createEffects, type Sound } from "./effects.ts";

/** How far ahead notes are handed to the audio clock, which never stutters. */
const AHEAD = 0.14;
const A2 = 110;

export function createOrchestra() {
  const audio = new AudioContext();
  const master = new GainNode(audio, { gain: 0 });
  const squash = new DynamicsCompressorNode(audio, { threshold: -16, ratio: 6 });
  const band = new GainNode(audio, { gain: 0.5 });
  band.connect(master);
  master.connect(squash).connect(audio.destination);
  const effects = createEffects(audio, master);

  let theme: Theme | undefined;
  let level = 0;
  let step = 0;
  let next = 0;
  let began = 0;
  let muted = false;
