import type { Unit } from "@voltage/core";

export const WAVES = ["sawtooth", "square", "triangle", "sine"] as const;

export interface Params {
  wave: (typeof WAVES)[number];
  octave: number;
  detune: number;
  sub: number;
  cutoff: number;
  resonance: number;
  sweep: number;
  decay: number;
}

const C3 = 130.81;

/** Two detuned oscillators and a sub through a swept low-pass filter. */
export function createVoice(ctx: AudioContext, initial: Params) {
  const oscillators = [-1, 1].map(() => new OscillatorNode(ctx));
  const sub = new OscillatorNode(ctx, { type: "sine" });
  const subLevel = new GainNode(ctx);
  const mix = new GainNode(ctx, { gain: 0.32 });
  const filter = new BiquadFilterNode(ctx, { type: "lowpass" });
  const vca = new GainNode(ctx, { gain: 0 });
  const output = new GainNode(ctx, { gain: 0.8 });
  const analyser = new AnalyserNode(ctx, { fftSize: 1024 });

  // One volt per octave: a unit of pitch is 1200 cents.
  const pitch = new GainNode(ctx, { gain: 1200 });
  for (const osc of [...oscillators, sub]) {
    pitch.connect(osc.detune);
    osc.start();
  }

  // A critically damped low-pass turns the gate's edges into an envelope.
  const gate = new BiquadFilterNode(ctx, { type: "lowpass", Q: -6.02 });
  const sweep = new GainNode(ctx);
  const cv = new GainNode(ctx, { gain: 2400 });
  gate.connect(vca.gain);
  gate.connect(sweep).connect(filter.detune);
  cv.connect(filter.detune);

  for (const osc of oscillators) osc.connect(mix);
  sub.connect(subLevel).connect(mix);
  mix.connect(filter).connect(vca).connect(output).connect(analyser);

  function update(params: Params) {
    const now = ctx.currentTime;
    oscillators.forEach((osc, i) => {
      osc.type = params.wave;
      osc.frequency.setTargetAtTime(
        C3 * 2 ** (params.octave + ((i ? 1 : -1) * params.detune) / 1200), now, 0.01);
    });
    sub.frequency.setTargetAtTime(C3 * 2 ** (params.octave - 1), now, 0.01);
    subLevel.gain.setTargetAtTime(params.sub * 1.6, now, 0.01);
    filter.frequency.setTargetAtTime(params.cutoff, now, 0.01);
    filter.Q.setTargetAtTime(params.resonance, now, 0.01);
    sweep.gain.setTargetAtTime(params.sweep * 4800, now, 0.01);
    gate.frequency.setTargetAtTime(1 / (2 * Math.PI * params.decay * 0.3), now, 0.01);
  }
  update(initial);

  const inputs: Unit["inputs"] = {
    pitch: { signal: "pitch", node: pitch },
    gate: { signal: "gate", node: gate },
    cutoff: { signal: "cv", node: cv },
  };
  const outputs: Unit["outputs"] = { out: { signal: "audio", node: output } };

  return {
    inputs,
    outputs,
    analyser,
    update,
    destroy() {
      for (const osc of [...oscillators, sub]) osc.stop();
      output.disconnect();
    },
  };
}
