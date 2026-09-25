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
