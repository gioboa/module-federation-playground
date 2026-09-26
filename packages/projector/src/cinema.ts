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
