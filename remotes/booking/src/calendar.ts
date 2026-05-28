import { addDays, fromDay, HORIZON, toDay } from "@casello/trip";

/** The days a pickup can be booked, starting tomorrow. */
export function calendar(today = toDay(new Date())) {
  return Array.from({ length: HORIZON }, (_, i) => {
    const day = addDays(today, i + 1);
    const date = fromDay(day);
    return {
      day,
      weekday: date.toLocaleDateString("en-GB", { weekday: "short" }),
      date: date.getDate(),
      month: date.toLocaleDateString("en-GB", { month: "short" }),
      weekend: date.getDay() % 6 === 0,
    };
  });
}
