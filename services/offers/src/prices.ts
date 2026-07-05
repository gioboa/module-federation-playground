const NOON = 12 * 60;
const CLOSES = 14 * 60;

/** Fresh goods keep their price until noon, then drop to half by closing time. */
export function freshPrice(cents: number, minute: number) {
  const late = Math.min(1, Math.max(0, (minute - NOON) / (CLOSES - NOON)));
  return Math.round((cents * (1 - late / 2)) / 10) * 10;
}

/** The more stalls you buy from, the more the market takes off. */
const STREET_DISCOUNTS = [
  { stalls: 5, percent: 15 },
  { stalls: 4, percent: 10 },
  { stalls: 3, percent: 5 },
];

export interface Bill {
  subtotal: number;
  percent: number;
  discount: number;
  total: number;
  /** What one more stall would bring, if anything. */
  next?: { missing: number; percent: number };
}
