import { BEATS, type Record, ROWS, type Tune } from "./records.ts";

const NOTES = [523.25, 440, 392, 329.63, 293.66];
/** How far ahead notes are handed to the audio clock, which never stutters. */
const AHEAD = 0.12;

/** Plays a tune in a loop. It reads the tune at every beat, so edits are heard at once. */
export function createPlayer(current: () => { record: Record; tune: Tune }, onBeat: (beat: number) => void) {
  let audio: AudioContext | undefined;
  let output: GainNode;
  let timer: ReturnType<typeof setInterval> | undefined;
  let beat = 0;
  let next = 0;
  let playing = false;
  /** False without a sound device. The record still turns, in silence. */
  let sound = false;

  const now = () => (sound ? audio!.currentTime : performance.now() / 1000);

  function note(frequency: number, wave: OscillatorType, at: number) {
    const oscillator = new OscillatorNode(audio!, { type: wave, frequency });
    const volume = new GainNode(audio!, { gain: 0 });
    volume.gain.setValueAtTime(0, at);
    volume.gain.linearRampToValueAtTime(wave === "square" ? 0.09 : 0.24, at + 0.01);
    volume.gain.exponentialRampToValueAtTime(0.001, at + 0.45);
    oscillator.connect(volume).connect(output);
    oscillator.start(at);
    oscillator.stop(at + 0.5);
  }

  function drum(at: number) {
    const oscillator = new OscillatorNode(audio!, { frequency: 130 });
    const volume = new GainNode(audio!, { gain: 0.5 });
    oscillator.frequency.exponentialRampToValueAtTime(45, at + 0.12);
    volume.gain.setValueAtTime(0.5, at);
    volume.gain.exponentialRampToValueAtTime(0.001, at + 0.16);
    oscillator.connect(volume).connect(output);
    oscillator.start(at);
    oscillator.stop(at + 0.2);
  }

  function schedule() {
    while (next < now() + AHEAD) {
      const { record, tune } = current();
      ROWS.forEach((_, row) => {
        if (!sound || tune[row][beat] !== "x") return;
        if (row < NOTES.length) note(NOTES[row], record.wave, next);
        else drum(next);
      });
      onBeat(beat);
      beat = (beat + 1) % BEATS;
      next += 60 / record.bpm / 2;
    }
  }

  return {
    async play() {
      playing = true;
      if (!audio) {
        audio = new AudioContext();
        output = new GainNode(audio, { gain: 0.5 });
        output.connect(audio.destination);
      }
      // Without a sound device some browsers never answer.
      await Promise.race([audio.resume(), new Promise((resolve) => setTimeout(resolve, 500))]);
      if (!playing) return;
      sound = audio.state === "running";
      clearInterval(timer);
      beat = 0;
      next = now() + 0.05;
      timer = setInterval(schedule, 40);
    },
    stop() {
      playing = false;
      clearInterval(timer);
      void audio?.suspend();
      onBeat(-1);
    },
    dispose() {
      playing = false;
      clearInterval(timer);
      void audio?.close();
    },
  };
}
