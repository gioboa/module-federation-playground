import { toDay } from "./dates.ts";
import { FLEET } from "./fleet.ts";
import { restore } from "./restore.ts";
import { newTicket } from "./ticket.ts";
import type { CarId, Trip } from "./types.ts";

const KEY = "casello:trip";

/**
 * The trip being planned. It is module state shared by React, Vue, Svelte and
 * plain TypeScript, so every remote must receive this same instance.
 */
class TripStore {
  #trip: Trip;
  #listeners = new Set<() => void>();

  constructor() {
    let saved: string | null = null;
    try {
      saved = sessionStorage.getItem(KEY);
    } catch {
      // Storage can be blocked. The trip then lives as long as the page.
    }
    this.#trip = restore(saved, toDay(new Date()));
  }

  // Arrow functions, so frameworks can take them as callbacks.
  get = () => this.#trip;

  subscribe = (listener: () => void) => {
    this.#listeners.add(listener);
    return () => void this.#listeners.delete(listener);
  };

  /** Changes the plan. A confirmed ticket no longer matches, so it is dropped. */
  plan = (change: Partial<Omit<Trip, "ticket">>) => this.#commit({ ...change, ticket: null });

  chooseCar = (car: CarId) => this.plan({ car, paint: FLEET[car].paint });

  confirm = () => this.#commit({ ticket: newTicket() });

  #commit(change: Partial<Trip>) {
    this.#trip = { ...this.#trip, ...change };
    try {
      sessionStorage.setItem(KEY, JSON.stringify(this.#trip));
    } catch {
      // See the constructor.
    }
    for (const listener of [...this.#listeners]) listener();
  }
}

export const trip = new TripStore();
