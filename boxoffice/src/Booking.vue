<script setup lang="ts">
import { cinema, clock, distance, HEIGHT, priceOf, viewAngle, WIDTH } from "@controcampo/projector";
import { computed, onMounted, onUnmounted } from "vue";
import Plan from "./Plan.vue";
import { dayName, euro, seatName, useCinema } from "./state.ts";
import TicketCard from "./TicketCard.vue";

const state = useCinema();
const seat = computed(() => state.value.pointed ?? state.value.sitting);
const free = computed(() => seat.value && !state.value.taken.includes(seat.value));
const total = computed(() => state.value.chosen.reduce((sum, id) => sum + priceOf(id), 0));

function buy() {
  // The souvenir is the frame that is on the screen right now.
  const sheet = Object.assign(document.createElement("canvas"), { width: Math.round((WIDTH / HEIGHT) * 300), height: 300 });
  if (cinema.picture?.width) sheet.getContext("2d")!.drawImage(cinema.picture, 0, 0, sheet.width, sheet.height);
  cinema.buy(sheet.toDataURL("image/jpeg", 0.88), clock.seconds);
}

function keys(event: KeyboardEvent) {
  if (event.key !== "Escape") return;
  if (state.value.sitting && !state.value.ticket) cinema.sit();
  else cinema.leave();
}
onMounted(() => addEventListener("keydown", keys));
onUnmounted(() => removeEventListener("keydown", keys));
</script>
