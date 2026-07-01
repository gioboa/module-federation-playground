/** Minutes since midnight. The market sets up at 7:00 and packs up at 14:00. */
export const OPENS = 7 * 60;
export const CLOSES = 14 * 60;

export const formatTime = (minute: number) =>
  `${Math.floor(minute / 60)}:${String(Math.floor(minute % 60)).padStart(2, "0")}`;

export function createClock(start = 9 * 60) {
  let minute = start;
  const listeners = new Set<() => void>();

  return {
    now: () => minute,
    set(next: number) {
      const clamped = Math.min(CLOSES, Math.max(OPENS, Math.round(next)));
      if (clamped === minute) return;
      minute = clamped;
      for (const listener of [...listeners]) listener();
    },
    subscribe(listener: () => void) {
      listeners.add(listener);
      return () => void listeners.delete(listener);
    },
  };
}

export type Clock = ReturnType<typeof createClock>;
export const clock = createClock();
