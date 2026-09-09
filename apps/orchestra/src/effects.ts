export type Sound = "shot" | "hit" | "hurt" | "dash" | "graze" | "slam" | "phase" | "burst" | "win" | "lose" | "land";

interface Sweep {
  type: OscillatorType;
  from: number;
  to: number;
  long: number;
  loud: number;
  /** Loudness of the noise on top. */
  noise?: number;
}

const SWEEPS: Record<Sound, Sweep> = {
  shot: { type: "square", from: 720, to: 260, long: 0.06, loud: 0.025 },
  hit: { type: "square", from: 300, to: 180, long: 0.05, loud: 0.04 },
  graze: { type: "sine", from: 1500, to: 2300, long: 0.08, loud: 0.07 },
  dash: { type: "triangle", from: 260, to: 980, long: 0.2, loud: 0.16, noise: 0.12 },
  hurt: { type: "sawtooth", from: 420, to: 60, long: 0.45, loud: 0.35, noise: 0.35 },
  slam: { type: "sine", from: 150, to: 38, long: 0.35, loud: 0.5, noise: 0.25 },
  land: { type: "sine", from: 120, to: 32, long: 0.6, loud: 0.7, noise: 0.3 },
  phase: { type: "sawtooth", from: 110, to: 880, long: 0.7, loud: 0.22, noise: 0.25 },
  burst: { type: "sine", from: 220, to: 28, long: 1.6, loud: 0.8, noise: 0.7 },
  win: { type: "triangle", from: 440, to: 1760, long: 0.8, loud: 0.3 },
  lose: { type: "triangle", from: 330, to: 55, long: 1.4, loud: 0.4 },
};

/** Drums and sound effects, all made of a sweep and some noise. */
export function createEffects(audio: AudioContext, output: AudioNode) {
  const noise = new AudioBuffer({ length: audio.sampleRate, sampleRate: audio.sampleRate });
  const samples = noise.getChannelData(0);
  for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;

  function fade(at: number, long: number, loud: number) {
    const volume = new GainNode(audio, { gain: 0 });
    volume.gain.setValueAtTime(loud, at);
    volume.gain.exponentialRampToValueAtTime(0.001, at + long);
    volume.connect(output);
    return volume;
  }

  function hiss(at: number, long: number, loud: number, above: number) {
    const source = new AudioBufferSourceNode(audio, { buffer: noise, loop: true });
    source.connect(new BiquadFilterNode(audio, { type: "highpass", frequency: above })).connect(fade(at, long, loud));
    source.start(at, Math.random());
    source.stop(at + long);
  }

  function sweep(at: number, { type, from, to, long, loud, noise: rough = 0 }: Sweep) {
    const voice = new OscillatorNode(audio, { type, frequency: from });
    voice.frequency.setValueAtTime(from, at);
    voice.frequency.exponentialRampToValueAtTime(to, at + long);
    voice.connect(fade(at, long, loud));
    voice.start(at);
    voice.stop(at + long);
    if (rough) hiss(at, long * 0.8, rough, 500);
  }

  return {
    play: (name: Sound) => sweep(audio.currentTime, SWEEPS[name]),
    drum(at: number, kind: "kick" | "snare" | "hat") {
      if (kind === "kick") sweep(at, { type: "sine", from: 150, to: 42, long: 0.16, loud: 0.6 });
      else if (kind === "snare") hiss(at, 0.14, 0.24, 1400);
      else hiss(at, 0.045, 0.1, 7000);
    },
  };
}
