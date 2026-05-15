import { addDays, isDay } from "./dates.ts";
import { isExtra } from "./extras.ts";
import { FLEET, isCar, isPaint } from "./fleet.ts";
import { isStation } from "./stations.ts";
import { TICKET } from "./ticket.ts";
import type { Trip } from "./types.ts";

export const MAX_DAYS = 14;
/** How far ahead a pickup can be booked. */
export const HORIZON = 14;

export function defaults(today: string): Trip {
  return {
    from: "milano",
    to: "roma",
    car: "lepre",
    paint: FLEET.lepre.paint,
    day: addDays(today, 1),
    hour: 9,
    days: 3,
    extras: [],
    ticket: null,
  };
}

const whole = (value: unknown, min: number, max: number): value is number =>
  Number.isInteger(value) && (value as number) >= min && (value as number) <= max;

/** Reads a saved trip. Anything missing, malformed or in the past is replaced. */
export function restore(text: string | null, today: string): Trip {
  const trip = defaults(today);
  let saved: Partial<Record<keyof Trip, unknown>>;
  try {
    saved = JSON.parse(text ?? "null") ?? {};
  } catch {
    return trip;
  }
  if (isStation(saved.from)) trip.from = saved.from;
  if (isStation(saved.to)) trip.to = saved.to;
  if (isCar(saved.car)) {
    trip.car = saved.car;
    trip.paint = FLEET[saved.car].paint;
  }
  if (isPaint(saved.paint)) trip.paint = saved.paint;
  if (whole(saved.hour, 0, 23)) trip.hour = saved.hour;
  if (whole(saved.days, 1, MAX_DAYS)) trip.days = saved.days;
  if (Array.isArray(saved.extras)) trip.extras = [...new Set(saved.extras.filter(isExtra))];
  const upcoming = isDay(saved.day) && saved.day > today && saved.day <= addDays(today, HORIZON);
  if (upcoming) {
    trip.day = saved.day as string;
    if (typeof saved.ticket === "string" && TICKET.test(saved.ticket)) trip.ticket = saved.ticket;
  }
  return trip;
}
