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
