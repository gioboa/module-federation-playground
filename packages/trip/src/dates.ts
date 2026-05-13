const DAY = /^\d{4}-\d{2}-\d{2}$/;

/** Formats a date as YYYY-MM-DD in local time, unlike toISOString. */
export function toDay(date: Date) {
  const pad = (value: number) => String(value).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function fromDay(day: string) {
  const [year, month, date] = day.split("-").map(Number);
  return new Date(year, month - 1, date);
}

export function addDays(day: string, days: number) {
  const date = fromDay(day);
  date.setDate(date.getDate() + days);
  return toDay(date);
}

export const isDay = (value: unknown): value is string =>
  typeof value === "string" && DAY.test(value) && toDay(fromDay(value)) === value;

export function formatDay(day: string) {
  return fromDay(day).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" });
}

export const formatHour = (hour: number) => `${String(hour).padStart(2, "0")}:00`;
