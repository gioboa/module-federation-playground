import { tape, type Touch } from "@vetro/court";

/** Every sound is made here from noise and one falling tone. Returns how to stop it. */
export function listen() {
  const audio = new AudioContext();
  void audio.resume();
  const out = audio.createDynamicsCompressor();
  out.connect(audio.destination);
  const noise = audio.createBuffer(1, audio.sampleRate / 4, audio.sampleRate);
  const data = noise.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;

  function knock(tone: number, length: number, bright: number, volume: number, side: number) {
    const now = audio.currentTime;
    const pan = new StereoPannerNode(audio, { pan: Math.max(-0.7, Math.min(0.7, side / 6)) });
    pan.connect(out);
    const fade = (peak: number, seconds: number) => {
      const gain = new GainNode(audio, { gain: 0 });
      gain.gain.setValueAtTime(peak, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + seconds);
      gain.connect(pan);
      return gain;
    };
    const body = new OscillatorNode(audio, { type: "sine", frequency: tone * 1.5 });
    body.frequency.exponentialRampToValueAtTime(tone, now + 0.03);
    body.connect(fade(volume, length));
    body.start(now);
    body.stop(now + length);
    const click = new AudioBufferSourceNode(audio, { buffer: noise });
    const filter = new BiquadFilterNode(audio, { type: "bandpass", frequency: bright, Q: 0.8 });
    click.connect(filter).connect(fade(volume * 0.7, length * 0.4));
    click.start(now);
  }

  const SOUNDS: Record<Touch["what"], (force: number, side: number) => void> = {
    floor: (force, side) => knock(150, 0.09, 900, Math.min(0.3, force * 0.035), side),
    glass: (force, side) => knock(95, 0.26, 2600, Math.min(0.5, force * 0.04), side),
    mesh: (force, side) => knock(210, 0.2, 5200, Math.min(0.3, force * 0.03), side),
    net: (_, side) => knock(80, 0.1, 500, 0.2, side),
  };
