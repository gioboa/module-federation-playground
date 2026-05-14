import type { Trip } from "./types.ts";

// No 0/O or 1/I: the code may be read out at a desk.
const ALPHABET = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";

export const TICKET = /^[2-9A-HJ-NP-Z]{4}-[2-9A-HJ-NP-Z]{4}$/;

export function newTicket(random: (bytes: Uint8Array<ArrayBuffer>) => Uint8Array = (bytes) => crypto.getRandomValues(bytes)) {
  const letters = Array.from(random(new Uint8Array(8)), (byte) => ALPHABET[byte % 32]);
  return `${letters.slice(0, 4).join("")}-${letters.slice(4).join("")}`;
}

export const isBooked = (trip: Trip) => trip.ticket !== null;
