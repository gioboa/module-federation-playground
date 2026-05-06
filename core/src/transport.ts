type StepListener = (step: number, time: number, duration: number) => void;
type Listener = () => void;

const LOOKAHEAD = 0.14;
const TICK_MS = 25;

/**
 * The single clock of the rack. It is module state, so it only works because
 * every remote receives this same module through the federation share scope.
 */
class Transport {
  bpm = 112;
  swing = 0.12;
  playing = false;
  /** Sixteenth note currently audible, -1 when stopped. */
  playhead = -1;

  #ctx?: AudioContext;
  #timer?: ReturnType<typeof setInterval>;
  #next = 0;
  #nextTime = 0;
  #queue: { step: number; time: number }[] = [];
  #steps = new Set<StepListener>();
  #changes = new Set<Listener>();

  get stepDuration() {
    return 60 / this.bpm / 4;
  }

  /** Called ahead of time for each sixteenth. Schedule audio at `time`. */
  onStep(listener: StepListener) {
    this.#steps.add(listener);
    return () => void this.#steps.delete(listener);
  }

  /** Called when the playhead, tempo or play state changes. For drawing. */
  onChange(listener: Listener) {
    this.#changes.add(listener);
    return () => void this.#changes.delete(listener);
  }

  set(values: { bpm?: number; swing?: number }) {
    Object.assign(this, values);
    this.#emit();
  }

  async start(ctx: AudioContext) {
    if (this.playing) return;
    this.playing = true;
    this.#ctx = ctx;
    // Resuming can hang without an audio device. The button must still react.
    this.#emit();
    await ctx.resume();
    if (!this.playing || this.#timer) return;
    this.#next = 0;
    this.#nextTime = ctx.currentTime + 0.06;
    this.#timer = setInterval(() => this.#schedule(), TICK_MS);
    this.#schedule();
  }

  stop() {
    this.playing = false;
    clearInterval(this.#timer);
    this.#timer = undefined;
    this.#queue = [];
    this.playhead = -1;
    this.#emit();
  }

  #schedule() {
    const now = this.#ctx!.currentTime;
    // Timers are throttled in background tabs: skip what is already late.
    if (this.#nextTime < now) this.#nextTime = now + 0.01;
    while (this.#nextTime < now + LOOKAHEAD) {
      const step = this.#next;
      const duration = this.stepDuration;
      const time = this.#nextTime + (step % 2 ? duration * this.swing : 0);
      for (const listener of this.#steps) listener(step, time, duration);
      this.#queue.push({ step, time });
      this.#nextTime += duration;
      this.#next = (step + 1) % 16;
    }
    let due = -1;
    while (this.#queue.length && this.#queue[0].time <= now) due = this.#queue.shift()!.step;
    if (due >= 0) {
      this.playhead = due;
      this.#emit();
    }
  }

  #emit() {
    for (const listener of this.#changes) listener();
  }
}

export const transport = new Transport();
