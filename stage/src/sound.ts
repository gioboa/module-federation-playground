import { tape, type Touch } from "@vetro/court";

/** Every sound is made here from noise and one falling tone. They go to the speakers, or to a recording. Returns how to stop it. */
export function listen(audio = new AudioContext(), to: AudioNode = audio.destination) {
  void audio.resume();
  const out = audio.createDynamicsCompressor();
  out.connect(to);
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

  let last = tape.time;
  const leave = tape.onFrame((time) => {
    const from = last;
    last = time;
    // Nothing on a pause, and nothing after a jump on the tape.
    if (time <= from || time - from > 0.25) return;
    for (const contact of tape.rally?.contacts.slice(-2) ?? []) {
      if (contact.at > from && contact.at <= time) knock(230, 0.13, 1500, 0.25 + Math.min(0.4, contact.speed / 200), contact.spot.x);
      for (const { at, what, force, spot } of contact.flight.touches) {
        const heard = !contact.next || at < contact.next.at;
        if (heard && at > from && at <= time) SOUNDS[what](force, spot.x);
      }
    }
  });

  return () => {
    leave();
    void audio.close();
  };
}
