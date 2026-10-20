import { cinema } from "@controcampo/projector";
import { onUnmounted, shallowRef } from "vue";

/** The state of the cinema, for a component. */
export function useCinema() {
  const state = shallowRef(cinema.get());
  onUnmounted(cinema.watch(() => (state.value = cinema.get())));
  return state;
}

const money = new Intl.NumberFormat("en-IE", { style: "currency", currency: "EUR" });
export const euro = (cents: number) => money.format(cents / 100);

const long = new Intl.DateTimeFormat("en-GB", { weekday: "long", day: "numeric", month: "long" });
export const dayName = (day: string) => long.format(new Date(`${day}T12:00`));

export const seatName = (id: string) => `Row ${id[0]}, seat ${id.slice(1)}`;
