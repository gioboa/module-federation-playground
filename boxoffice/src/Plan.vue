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

<template>
  <div class="plan" role="group" aria-label="Seats" @pointerleave="cinema.point()">
    <i class="screen" aria-hidden="true" />
    <div v-for="(row, r) in ROWS" :key="row" class="row">
      <span aria-hidden="true">{{ row }}</span>
      <button
        v-for="seat in SEATS"
        :key="seat"
        type="button"
        :data-seat="`${row}${seat}`"
        :class="{ aisle: seat === half + 1, pointed: state.pointed === `${row}${seat}` }"
        :tabindex="r === 4 && seat === half ? 0 : -1"
        :aria-label="`${seatName(`${row}${seat}`)}, ${state.taken.includes(`${row}${seat}`) ? 'taken' : euro(priceOf(`${row}${seat}`))}`"
        :aria-pressed="state.chosen.includes(`${row}${seat}`)"
        :aria-disabled="state.taken.includes(`${row}${seat}`)"
        @click="cinema.toggle(`${row}${seat}`)"
        @pointerenter="cinema.point(`${row}${seat}`)"
        @keydown="walk($event, r, seat)"
      />
    </div>
  </div>
</template>

<style scoped>
.plan { --cell: 19px; display: grid; justify-content: center; }
.screen { height: 3px; margin: 0 auto 8px; width: 62%; background: var(--ink); }
.row { display: grid; grid-template-columns: 18px repeat(7, var(--cell)) 12px repeat(7, var(--cell)); align-items: center; }
.row span { font-size: 12px; opacity: .7; }
button { width: var(--cell); height: var(--cell); padding: 2px; border: 0; background: none; }
.aisle { grid-column: 10; }
button::before { content: ""; display: block; width: 100%; height: 100%; border: 1.5px solid var(--ink); border-radius: 3px 3px 5px 5px; transition: transform .2s cubic-bezier(.3, 1.8, .5, 1), background .15s; }
button[aria-disabled="true"] { cursor: default; }
button[aria-disabled="true"]::before { border-color: transparent; background: color-mix(in srgb, var(--ink) 20%, transparent); }
button:is(:hover, .pointed):not([aria-disabled="true"])::before { background: color-mix(in srgb, var(--accent) 35%, transparent); transform: scale(1.18); }
button[aria-pressed="true"]::before { border-color: var(--accent); background: var(--accent) !important; }

@media (max-width: 720px) { .plan { --cell: 23px; } }
</style>
