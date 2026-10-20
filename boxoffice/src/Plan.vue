<script setup lang="ts">
import { cinema, priceOf, ROWS, SEATS } from "@controcampo/projector";
import { euro, seatName, useCinema } from "./state.ts";

const state = useCinema();
const half = SEATS / 2;

/** The arrow keys move between seats, and Tab enters and leaves the plan. */
function walk(event: KeyboardEvent, row: number, seat: number) {
  const step = { ArrowLeft: [0, -1], ArrowRight: [0, 1], ArrowUp: [-1, 0], ArrowDown: [1, 0] }[event.key];
  if (!step) return;
  event.preventDefault();
  const next = `${ROWS[Math.min(ROWS.length - 1, Math.max(0, row + step[0]))]}${Math.min(SEATS, Math.max(1, seat + step[1]))}`;
  (event.currentTarget as HTMLElement).closest(".plan")!.querySelector<HTMLElement>(`[data-seat="${next}"]`)?.focus();
}
</script>
