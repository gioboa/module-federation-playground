import {
  approach, describe, driverOf, findPath, formatMoney, journey, KINDS, minutesLeft, ride, waitFor, type KindId, type Phase, type Ride,
} from "@passaggio/ride";
import type { AlpineComponent } from "alpinejs";
import { loadPricing, type Pricing } from "./pricing.ts";
import { search } from "./search.ts";

// Kept out of the component: Alpine would wrap the module in a proxy.
let pricing: Pricing | undefined;

interface Panel {
  ride: Ride;
  phase: Phase;
  now: number;
  /** The end being searched for, if any. */
  editing: "pickup" | "dropoff" | null;
  text: string;
  pricing: "loading" | "ready" | "failed";
  stop: () => void;
  pick(junction: number): void;
  [member: string]: unknown;
}

/** State and actions behind panel.html. */
export const panel = (): AlpineComponent<Panel> => ({
  ride: ride.get(),
  phase: ride.phase(),
  now: Date.now(),
  editing: null,
  text: "",
  pricing: "loading",
  kinds: Object.values(KINDS),
  stop: () => {},

  async init() {
    const unsubscribe = ride.subscribe(() => {
      this.ride = ride.get();
      this.phase = ride.phase();
      this.now = Date.now();
    });
    // The countdown and the busy hours follow the clock.
    const timer = setInterval(() => (this.now = Date.now()), 500);
    this.stop = () => {
      unsubscribe();
      clearInterval(timer);
    };
    pricing = await loadPricing();
    this.pricing = pricing ? "ready" : "failed";
  },
  destroy() {
    this.stop();
  },

  get field() {
    return this.editing ?? (this.ride.dropoff === null ? "dropoff" : null);
  },
  get results() {
    const { pickup, dropoff } = this.ride;
    return search(this.text, pickup, this.field === "pickup" ? dropoff : pickup);
  },
  shown(end: "pickup" | "dropoff") {
    if (this.editing === end) return this.text;
    const junction = this.ride[end];
    return junction === null ? "" : describe(junction);
  },
  edit(end: "pickup" | "dropoff") {
    if (this.editing === end) return;
    this.editing = end;
    this.text = "";
  },
  pick(junction: number) {
    ride.setEnd(this.field as "pickup" | "dropoff", junction);
    this.editing = null;
    this.text = "";
    // Keeps the keyboard in the panel when the list goes away.
    this.$nextTick(() => document.querySelector<HTMLElement>("[data-next]")?.focus());
  },
  pickFirst() {
    const [first] = this.results as ReturnType<typeof search>;
    if (first) this.pick(first.junction);
  },
  close() {
    this.editing = null;
    this.text = "";
  },

  get path() {
    return findPath(this.ride.pickup, this.ride.dropoff ?? this.ride.pickup);
  },
  price(kind: KindId) {
    if (this.pricing !== "ready") return "";
    const { km, minutes } = this.path as ReturnType<typeof findPath>;
    return formatMoney(pricing!.quote({ kind, km, minutes, at: this.ride.trip?.requestedAt ?? this.now }).total);
  },
  get summary() {
    const { km, minutes } = this.path as ReturnType<typeof findPath>;
    return `${km.toFixed(1)} km, about ${Math.round(minutes)} min`;
  },
  wait: waitFor,
  choose: (kind: KindId) => ride.choose(kind),
  request: () => ride.request(),
  cancel: () => ride.cancel(),
  board: () => ride.board(),
  back: () => ride.clearDropoff(),

  get driver() {
    return this.ride.trip ? driverOf(this.ride.trip) : undefined;
  },
  get kindName() {
    return KINDS[this.ride.kind].name;
  },
  get destination() {
    return this.ride.dropoff === null ? "" : describe(this.ride.dropoff);
  },
  get left() {
    const { trip } = this.ride;
    if (!trip) return 0;
    return minutesLeft(journey(this.ride, trip) ?? approach(this.ride, trip), this.now);
  },
  get headline() {
    const minutes = `${this.left} min`;
    return {
      planning: "Where to?",
      choosing: "Choose a ride",
      searching: "Finding your driver",
      arriving: `Arriving in ${minutes}`,
      waiting: "Your driver is here",
      riding: `${minutes} to go`,
      done: "You have arrived",
    }[this.phase];
  },
});
