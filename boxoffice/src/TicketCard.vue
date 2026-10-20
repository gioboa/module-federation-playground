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
