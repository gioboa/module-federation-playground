type Watcher = (seconds: number) => void;

/** Runs the film. Picture, strip and auditorium look at the same clock, so they never drift apart. */
export function createClock(tick: (frame: (now: number) => void) => void = (frame) => void requestAnimationFrame(frame)) {
  const watchers = new Set<Watcher>();
  let seconds = 0;
  let loop = 24;
  let playing = false;
  let before = 0;
  let asked = false;

  const show = () => {
    for (const watcher of [...watchers]) watcher(seconds);
  };

  function ask() {
    if (asked || !playing) return;
    asked = true;
    tick((now) => {
      asked = false;
      if (!playing) return;
      // After a pause of the whole page the film goes on where it was.
      const step = before ? Math.min(0.25, (now - before) / 1000) : 0;
      before = now;
      seconds = (seconds + step) % loop;
      show();
      ask();
    });
  }

  return {
    get seconds() { return seconds; },
    get loop() { return loop; },
    get playing() { return playing; },
    load(length: number, start = 0) {
      loop = length;
      seconds = start % length;
      show();
    },
    play() {
      playing = true;
      before = 0;
      ask();
    },
    pause() {
      playing = false;
    },
    seek(to: number) {
      seconds = Math.min(loop - 0.001, Math.max(0, to));
      show();
    },
    /** Calls back now and at every picture. */
    watch(watcher: Watcher) {
      watchers.add(watcher);
      watcher(seconds);
      return () => void watchers.delete(watcher);
    },
  };
}

export const clock = createClock();
