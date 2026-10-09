import type { Film, Show } from "@controcampo/projector";

const names = new Intl.DateTimeFormat("en", { weekday: "long" });
const pad = (value: number) => String(value).padStart(2, "0");

export interface Day {
  name: string;
  date: string;
  shows: (Show & { over: boolean })[];
}

/** Three days of shows, from today. */
export function nextDays(film: Film, times: readonly string[], now = new Date()): Day[] {
  return [0, 1, 2].map((later) => {
    const day = new Date(now.getFullYear(), now.getMonth(), now.getDate() + later);
    const date = `${day.getFullYear()}-${pad(day.getMonth() + 1)}-${pad(day.getDate())}`;
    return {
      name: ["Today", "Tomorrow"][later] ?? names.format(day),
      date,
      shows: times.map((time) => ({
        id: `${film.id}/${date}/${time}`,
        film: film.id,
        day: date,
        time,
        over: later === 0 && time <= `${pad(now.getHours())}:${pad(now.getMinutes())}`,
      })),
    };
  });
}
