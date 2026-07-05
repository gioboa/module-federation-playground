const NOON = 12 * 60;
const CLOSES = 14 * 60;

/** Fresh goods keep their price until noon, then drop to half by closing time. */
export function freshPrice(cents: number, minute: number) {
  const late = Math.min(1, Math.max(0, (minute - NOON) / (CLOSES - NOON)));
  return Math.round((cents * (1 - late / 2)) / 10) * 10;
}
