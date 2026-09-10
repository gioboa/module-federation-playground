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

  const pitch = (degree: number, octave: number) =>
    A2 * 2 ** (theme!.scale[degree % theme!.scale.length] / 12 + octave);

  function note(frequency: number, at: number, long: number, loud: number, type: OscillatorType, bright: number) {
    const voice = new OscillatorNode(audio, { type, frequency });
    const filter = new BiquadFilterNode(audio, { type: "lowpass", frequency: bright, Q: 3 });
    const volume = new GainNode(audio, { gain: 0 });
    volume.gain.setValueAtTime(0, at);
    volume.gain.linearRampToValueAtTime(loud, at + 0.008);
    volume.gain.exponentialRampToValueAtTime(0.001, at + long);
    voice.connect(filter).connect(volume).connect(band);
    voice.start(at);
    voice.stop(at + long + 0.02);
  }

  /** One sixteenth. Angrier giants bring in more of the band. */
  function perform(at: number, sixteenth: number) {
    const { bass, lead, wave } = theme!;
    const place = step % 16;
    const low = bass[place];
    if (low !== ".") note(pitch(Number(low), -1), at, sixteenth * 1.8, 0.5, "sawtooth", 320 + level * 260);
    const bar = Math.floor(step / 16) % 4;
    const high = lead[bar === 3 ? 15 - place : place];
    if (high !== "." && (level > 0 || place % 4 === 0)) note(pitch(Number(high), 1), at, sixteenth * 2.4, 0.17, wave, 1800 + level * 900);
    if (level >= 3 && place % 2) note(pitch((place * 3 + bar) % 8, 2), at, sixteenth, 0.07, "square", 4200);
    if (level >= 1 && place % 4 === 0) effects.drum(at, "kick");
    if (level >= 2 && place % 8 === 4) effects.drum(at, "snare");
    if (level >= 1 && (place % 4 === 2 || (level >= 3 && place % 2))) effects.drum(at, "hat");
  }

  setInterval(() => {
    if (!theme || audio.state !== "running") return;
    const sixteenth = 60 / theme.bpm / 4;
    // After a pause the past is skipped, not played at once.
    if (next < audio.currentTime) {
      const late = Math.ceil((audio.currentTime - next) / sixteenth);
      step += late;
      next += late * sixteenth;
    }
    while (next < audio.currentTime + AHEAD) {
      perform(next, sixteenth);
      step++;
      next += sixteenth;
    }
  }, 30);

  return {
    resume: () => void audio.resume(),
    play(song: Theme) {
      theme = song;
      step = 0;
      next = began = audio.currentTime + 0.08;
    },
    mood: (mood: number) => void (level = mood),
    sound(name: Sound) {
      if (!muted && audio.state === "running") effects.play(name);
    },
    mute(on: boolean) {
      muted = on;
      master.gain.setTargetAtTime(on ? 0 : 0.8, audio.currentTime, 0.05);
    },
    beat() {
      if (!theme || audio.state !== "running") return undefined;
      return Math.max(0, ((audio.currentTime - began) * theme.bpm) / 60);
    },
  };
}
