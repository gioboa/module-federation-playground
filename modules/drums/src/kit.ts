export const DRUMS = ["kick", "snare", "hat", "clap"] as const;
export type Drum = (typeof DRUMS)[number];

export function noise(ctx: AudioContext) {
  const buffer = ctx.createBuffer(1, ctx.sampleRate / 2, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  return buffer;
}

/** Synthesises one hit. Nodes are collected once their source has stopped. */
export function hit(
  drum: Drum,
  ctx: AudioContext,
  out: AudioNode,
  buffer: AudioBuffer,
  time: number,
  tone: number,
) {
  const envelope = (peak: number, decay: number, at = time) => {
    const gain = new GainNode(ctx, { gain: 0 });
    gain.gain.setValueAtTime(peak, at);
    gain.gain.exponentialRampToValueAtTime(0.0001, at + decay);
    gain.connect(out);
    return gain;
  };
  const sweep = (type: OscillatorType, from: number, to: number, glide: number, length: number) => {
    const osc = new OscillatorNode(ctx, { type, frequency: from });
    osc.frequency.setValueAtTime(from, time);
    osc.frequency.exponentialRampToValueAtTime(to, time + glide);
    osc.start(time);
    osc.stop(time + length);
    return osc;
  };
  const hiss = (type: BiquadFilterType, frequency: number, Q: number, at: number, length: number) => {
    const source = new AudioBufferSourceNode(ctx, { buffer });
    source.start(at, Math.random() * 0.2, length);
    return source.connect(new BiquadFilterNode(ctx, { type, frequency, Q }));
  };

  if (drum === "kick") {
    sweep("sine", 130 + tone * 130, 44 + tone * 14, 0.09, 0.45).connect(envelope(1, 0.42));
  } else if (drum === "snare") {
    sweep("triangle", 240 + tone * 60, 150, 0.08, 0.2).connect(envelope(0.45, 0.14));
    hiss("highpass", 1200 + tone * 1800, 0.7, time, 0.25).connect(envelope(0.4, 0.2));
  } else if (drum === "hat") {
    hiss("highpass", 6500 + tone * 3500, 1, time, 0.08).connect(envelope(0.26, 0.055));
  } else {
    for (const delay of [0, 0.012, 0.026]) {
      hiss("bandpass", 1100 + tone * 900, 1.4, time + delay, 0.22).connect(
        envelope(0.5, delay === 0.026 ? 0.2 : 0.02, time + delay),
      );
    }
  }
}
