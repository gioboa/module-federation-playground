import {
  addDays, EXTRAS, formatDay, formatHour, formatMoney, formatRounded, MAX_DAYS, trip, type ExtraId, type Trip,
} from "@casello/trip";
import type { AlpineComponent } from "alpinejs";
import { calendar } from "./calendar.ts";
import { loadPricing, type Pricing } from "./pricing.ts";
import type { Quote } from "pricing/quote";

// Kept out of the component: Alpine would wrap the module in a proxy.
let pricing: Pricing | undefined;

interface Booking {
  plan: Trip;
  pricing: "loading" | "ready" | "failed";
  /** The hour under the pointer, previewed above the chart. */
  hovered: number | null;
  unsubscribe: () => void;
  readonly quote: Quote;
  readonly prices: number[];
  readonly canary: boolean;
  readonly shownHour: number;
  readonly cheapest: number;
  readonly returnDay: string;
  [member: string]: unknown;
}

/** State and actions behind booking.html. */
export const booking = (): AlpineComponent<Booking> => ({
  plan: trip.get(),
  days: calendar(),
  hours: Array.from({ length: 24 }, (_, hour) => hour),
  extras: Object.values(EXTRAS),
  maxDays: MAX_DAYS,
  pricing: "loading",
  hovered: null,
  unsubscribe: () => {},

  async init() {
    this.unsubscribe = trip.subscribe(() => (this.plan = trip.get()));
    pricing = await loadPricing();
    this.pricing = pricing ? "ready" : "failed";
  },
  destroy() {
    this.unsubscribe();
  },

  get quote() {
    return this.pricing === "ready" ? pricing!.quote(this.plan) : { lines: [], total: 0 };
  },
  get prices() {
    return this.pricing === "ready" ? pricing!.quoteByHour(this.plan) : [];
  },
  get canary() {
    return this.pricing === "ready" && pricing!.release === "canary";
  },
  get shownHour() {
    return this.hovered ?? this.plan.hour;
  },
  get cheapest() {
    return this.prices.indexOf(Math.min(...this.prices));
  },
  get returnDay() {
    return formatDay(addDays(this.plan.day, this.plan.days));
  },

  /** Bars start at zero, so their heights compare honestly. */
  barHeight(hour: number) {
    return this.prices.length ? `${(this.prices[hour] / Math.max(...this.prices)) * 100}%` : "30%";
  },
  hourLabel(hour: number) {
    return this.prices.length ? `${formatHour(hour)}, ${formatMoney(this.prices[hour])}` : formatHour(hour);
  },
  toggle(id: ExtraId) {
    const { extras } = this.plan;
    trip.plan({ extras: extras.includes(id) ? extras.filter((extra) => extra !== id) : [...extras, id] });
  },
  change: (values: Partial<Omit<Trip, "ticket">>) => trip.plan(values),
  confirm() {
    trip.confirm();
    location.hash = "key";
  },
  formatHour,
  formatMoney,
  formatRounded,
});
