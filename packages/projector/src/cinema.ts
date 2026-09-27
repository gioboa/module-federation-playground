import type { Credits } from "./credits.ts";
import { priceOf, seatIds, takenSeats } from "./hall.ts";

export type Film = Credits & { id: string };

export interface Show {
  /** Such as "meridiana/2026-12-30/21:00". */
  id: string;
  film: string;
  /** ISO date. */
  day: string;
  time: string;
}

export interface Ticket {
  id: string;
  show: Show;
  title: string;
  seats: readonly string[];
  /** In cents. */
  price: number;
  /** The picture that was on the screen, and its moment. */
  frame: string;
  moment: number;
  paper: string;
  ink: string;
}

export interface CinemaState {
  films: readonly Film[];
  /** The film on the screen. */
  film?: Film;
  /** The show that is being booked. */
  show?: Show;
  taken: readonly string[];
  chosen: readonly string[];
  /** Where the visitor sits to try the view. */
  sitting?: string;
  /** The seat under the pointer. */
  pointed?: string;
  /** Just bought. */
  ticket?: Ticket;
  tickets: readonly Ticket[];
}

export const MOST_SEATS = 6;
const KEY = "controcampo:tickets";

export function createCinema(storage: Pick<Storage, "getItem" | "setItem"> | undefined = globalThis.localStorage) {
  let state: CinemaState = { films: [], taken: [], chosen: [], tickets: restore(read()) };
  const watchers = new Set<() => void>();
  /** The canvas that shows the film, for everybody who wants to show it too. */
  let picture: HTMLCanvasElement | undefined;

  function read(): unknown {
    try {
      return JSON.parse(storage?.getItem(KEY) ?? "[]");
    } catch {
      return [];
    }
  }

  function set(change: Partial<CinemaState>) {
    state = { ...state, ...change };
    for (const watcher of [...watchers]) watcher();
  }

  return {
    /** The same object until something changes, as useSyncExternalStore wants. */
    get: () => state,
    watch(watcher: () => void) {
      watchers.add(watcher);
      return () => void watchers.delete(watcher);
    },
    get picture() { return picture; },
    set picture(canvas) { picture = canvas; },

    announce: (films: readonly Film[]) => set({ films }),
    show(id: string) {
      const film = state.films.find((one) => one.id === id);
      if (film && film !== state.film) set({ film });
    },

    enter: (show: Show) => set({ show, taken: takenSeats(show.id), chosen: [], sitting: undefined, pointed: undefined, ticket: undefined }),
    leave: () => set({ show: undefined, taken: [], chosen: [], sitting: undefined, pointed: undefined, ticket: undefined }),
    point(seat?: string) {
      if (seat !== state.pointed) set({ pointed: seat });
    },
    /** Takes a seat and sits down, or gives it back. */
    toggle(seat: string) {
      const { show, taken, chosen, ticket } = state;
      if (!show || ticket || !seatIds.includes(seat) || taken.includes(seat)) return;
      if (chosen.includes(seat)) {
        const left = chosen.filter((other) => other !== seat);
        set({ chosen: left, sitting: state.sitting === seat ? left.at(-1) : state.sitting });
      } else if (chosen.length < MOST_SEATS) {
        set({ chosen: [...chosen, seat], sitting: seat });
      }
    },
    sit: (seat?: string) => set({ sitting: seat }),
    /** Buys the chosen seats, with the picture that is on the screen as a souvenir. */
    buy(frame: string, moment: number) {
      const { show, chosen, film, tickets } = state;
      if (!show || !film || !chosen.length) return;
      const ticket: Ticket = {
        id: `${show.id}/${[...chosen].sort().join("-")}`,
        show, frame, moment,
        title: film.title,
        seats: [...chosen].sort((a, b) => seatIds.indexOf(a) - seatIds.indexOf(b)),
        price: chosen.reduce((sum, seat) => sum + priceOf(seat), 0),
        paper: film.paper,
        ink: film.ink,
      };
      const kept = [ticket, ...tickets].slice(0, 12);
      try {
        storage?.setItem(KEY, JSON.stringify(kept));
      } catch {
        // The ticket is valid until the page is closed.
      }
      set({ ticket, tickets: kept });
      return ticket;
    },
  };
}

/** Keeps the tickets that still make sense, whatever was saved. */
export function restore(saved: unknown): Ticket[] {
  if (!Array.isArray(saved)) return [];
  return saved.filter(
    (ticket) =>
      ticket !== null &&
      typeof ticket === "object" &&
      ["id", "title", "paper", "ink"].every((key) => typeof ticket[key] === "string") &&
      typeof ticket.frame === "string" && /^(data:image\/|$)/.test(ticket.frame) &&
      Number.isInteger(ticket.price) &&
      typeof ticket.moment === "number" &&
      Array.isArray(ticket.seats) && ticket.seats.every((seat: unknown) => seatIds.includes(seat as string)) &&
      typeof ticket.show?.day === "string" && typeof ticket.show?.time === "string",
  );
}

export const cinema = createCinema();
