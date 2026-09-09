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
