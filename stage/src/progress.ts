export interface Progress {
  beaten: string[];
  weapon: string;
  best: Record<string, number>;
  /** Addresses of giants that the player summoned. */
  summoned: string[];
  assist: boolean;
  sound: boolean;
}

const KEY = "colossi";
const strings = (value: unknown) => (Array.isArray(value) ? value.filter((one) => typeof one === "string") : []);

/** Keeps what makes sense, whatever was saved. */
export function restore(saved: unknown): Progress {
  const old = (saved && typeof saved === "object" ? saved : {}) as Partial<Record<keyof Progress, unknown>>;
  const best = Object.entries(old.best ?? {}).filter(([, score]) => Number.isFinite(score));
  return {
    beaten: strings(old.beaten),
    weapon: typeof old.weapon === "string" ? old.weapon : "",
    best: Object.fromEntries(best) as Record<string, number>,
    summoned: strings(old.summoned),
    assist: old.assist === true,
    sound: old.sound !== false,
  };
}

export function readProgress() {
  try {
    return restore(JSON.parse(localStorage.getItem(KEY) ?? "null"));
  } catch {
    return restore(null);
  }
}

export function saveProgress(progress: Progress) {
  try {
    localStorage.setItem(KEY, JSON.stringify(progress));
  } catch {
    // The game goes on, and forgets when the page is closed.
  }
}
