import { dispatch } from "./dispatch.ts";
import type { KindId } from "./kinds.ts";
import { fresh, restore } from "./restore.ts";
import { nextChange, phaseAt, type Phase } from "./timeline.ts";
import type { Ride, Trip } from "./types.ts";

const KEY = "passaggio:ride";

/**
 * The ride, shared by the shell and every remote. It is module state, so all of
 * them must receive this same instance through the federation share scope.
 */
class RideStore {
  #ride: Ride;
  #listeners = new Set<() => void>();
  #timer?: ReturnType<typeof setTimeout>;

  constructor() {
    let saved: string | null = null;
    try {
      saved = sessionStorage.getItem(KEY);
    } catch {
      // Storage can be blocked. The ride then lives as long as the page.
    }
    this.#ride = restore(saved, Date.now());
    this.#schedule();
  }

  // Arrow functions, so frameworks can take them as callbacks.
  get = () => this.#ride;
  phase = (): Phase => phaseAt(this.#ride, Date.now());

  subscribe = (listener: () => void) => {
    this.#listeners.add(listener);
    return () => void this.#listeners.delete(listener);
  };

  /** Moves one end of the ride. Choosing the other end's place swaps the two. */
  setEnd = (end: "pickup" | "dropoff", junction: number) => {
    const { pickup, dropoff, trip } = this.#ride;
    if (trip) return;
    if (end === "pickup") {
      this.#commit({ pickup: junction, dropoff: junction === dropoff ? pickup : dropoff });
    } else if (junction !== pickup) {
      this.#commit({ dropoff: junction });
    } else if (dropoff !== null) {
      this.#commit({ pickup: dropoff, dropoff: junction });
    }
  };

  clearDropoff = () => !this.#ride.trip && this.#commit({ dropoff: null });

  choose = (kind: KindId) => !this.#ride.trip && this.#commit({ kind });

  request = () => {
    if (this.phase() === "choosing") this.#commit({ trip: dispatch(this.#ride, Date.now()) });
  };

  /** Possible until the ride starts. */
  cancel = () => {
    if (this.#ride.trip?.boardedAt === null) this.#commit({ trip: null });
  };

  board = () => this.phase() === "waiting" && this.#update({ boardedAt: Date.now() });

  rate = (stars: number) => this.#update({ stars });
  tip = (tip: number) => this.#update({ tip });

  /** Starts over from where the last ride ended. */
  again = () => this.#commit({ ...fresh(), pickup: this.#ride.dropoff ?? this.#ride.pickup, kind: this.#ride.kind });

  #update(change: Partial<Trip>) {
    if (this.#ride.trip) this.#commit({ trip: { ...this.#ride.trip, ...change } });
  }

  #commit(change: Partial<Ride>) {
    this.#ride = { ...this.#ride, ...change };
    try {
      sessionStorage.setItem(KEY, JSON.stringify(this.#ride));
    } catch {
      // See the constructor.
    }
    this.#emit();
  }

  #emit() {
    this.#schedule();
    for (const listener of [...this.#listeners]) listener();
  }

  /** Tells everyone when time alone moves the ride on. */
  #schedule() {
    clearTimeout(this.#timer);
    const next = nextChange(this.#ride, Date.now());
    if (next !== undefined) this.#timer = setTimeout(() => this.#emit(), next - Date.now() + 5);
  }
}

export const ride = new RideStore();
