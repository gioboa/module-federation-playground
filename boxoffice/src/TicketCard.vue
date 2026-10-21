<script setup lang="ts">
import { random, type Ticket } from "@controcampo/projector";
import { computed } from "vue";
import { dayName, euro } from "./state.ts";

const { ticket } = defineProps<{ ticket: Ticket }>();

/** Bars that are different for every ticket, and always the same for one. */
const bars = computed(() => {
  const dice = random([...ticket.id].reduce((sum, letter) => Math.imul(sum, 33) + letter.charCodeAt(0), 5));
  let x = 0;
  const path: string[] = [];
  while (x < 118) {
    const wide = 1 + Math.floor(dice() * 3);
    path.push(`M${x} 0h${wide}v30h-${wide}z`);
    x += wide + 1 + Math.floor(dice() * 3);
  }
  return path.join("");
});
const moment = computed(() => `${Math.floor(ticket.moment)}:${String(Math.floor((ticket.moment % 1) * 24)).padStart(2, "0")}`);
</script>

<template>
  <article class="ticket" :style="{ '--paper': ticket.paper, '--ink': ticket.ink }" :aria-label="`Ticket for ${ticket.title}`">
    <img v-if="ticket.frame" :src="ticket.frame" :alt="`A frame of ${ticket.title}`" width="717" height="300" />
    <div class="body">
      <h3>{{ ticket.title }}</h3>
      <p>{{ dayName(ticket.show.day) }}, {{ ticket.show.time }}</p>
      <p><b>{{ ticket.seats.join(", ") }}</b></p>
      <p>{{ euro(ticket.price) }}</p>
      <svg viewBox="0 0 120 30" preserveAspectRatio="none" aria-hidden="true"><path :d="bars" /></svg>
      <p class="moment">Your frame: second {{ moment }}</p>
    </div>
  </article>
</template>

<style scoped>
.ticket { background: color-mix(in srgb, var(--paper) 99%, transparent); color: var(--ink); }
img { display: block; width: 100%; height: auto; }
.body { display: grid; grid-template-columns: 1fr auto; gap: 4px 20px; padding: 18px 20px 16px; }
h3, p { margin: 0; }
h3 { font-size: 26px; font-weight: 600; line-height: 1.1; letter-spacing: -.02em; }
.body p:nth-of-type(odd) { justify-self: end; text-align: right; }
.body p:first-of-type { align-self: end; }
b { font-weight: 600; }
.body p:nth-of-type(2) { justify-self: start; }
.body p:nth-of-type(3) { justify-self: end; }
svg { grid-column: 1 / -1; width: 100%; height: 34px; margin-top: 10px; fill: var(--ink); }
.moment { grid-column: 1 / -1; justify-self: start !important; font-size: 14px; opacity: .8; }
</style>
