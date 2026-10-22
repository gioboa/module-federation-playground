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

<template>
  <Transition name="desk" appear>
    <section v-if="state.show && state.film && !state.ticket" class="desk" aria-label="Box office">
      <div class="show">
        <h1>{{ state.film.title }}</h1>
        <p>{{ dayName(state.show.day) }}, {{ state.show.time }}</p>
        <button type="button" class="quiet" @click="cinema.leave()">Back to the foyer</button>
      </div>
      <Plan />
      <div class="choice">
        <div class="view" role="status">
          <template v-if="seat">
            <h2>{{ seatName(seat) }}</h2>
            <p v-if="free">{{ distance(seat).toFixed(1) }} m from the screen, which fills {{ viewAngle(seat).toFixed(0) }}° of your view.</p>
            <p v-else>Somebody was faster.</p>
          </template>
          <template v-else>
            <h2>Choose a seat</h2>
            <p>You will see the film from there.</p>
          </template>
        </div>
        <div class="pay">
          <button type="button" class="solid" :disabled="!state.chosen.length" @click="buy">
            {{ state.chosen.length ? `Buy ${state.chosen.length === 1 ? "1 seat" : `${state.chosen.length} seats`}, ${euro(total)}` : "Buy" }}
          </button>
          <button v-if="state.sitting" type="button" class="quiet" @click="cinema.sit()">See the whole room</button>
          <button v-else-if="state.chosen.length" type="button" class="quiet" @click="cinema.sit(state.chosen.at(-1))">Sit down again</button>
        </div>
      </div>
    </section>
  </Transition>

  <div v-if="state.ticket" class="done">
    <div class="slot">
      <TicketCard class="fresh" :ticket="state.ticket" />
    </div>
    <p role="status">See you there. This is a demo, so no money moved.</p>
    <div class="after">
      <button type="button" class="solid light" @click="cinema.leave()">Back to the foyer</button>
      <a :href="state.ticket.frame" :download="`${state.ticket.title}.jpg`">Save the frame</a>
    </div>
  </div>
</template>

<style scoped>
h1, h2, p { margin: 0; }
button { font: inherit; color: inherit; }
.desk { display: grid; grid-template-columns: 1fr auto 1fr; gap: 40px; align-items: center; padding: 18px 32px 20px; background: color-mix(in srgb, var(--paper) 99%, transparent); color: var(--ink); }
h1, h2 { font-size: 28px; font-weight: 600; line-height: 1.1; letter-spacing: -.025em; }
.show p { margin: 4px 0 14px; }
.choice { display: grid; gap: 14px; justify-self: end; width: min(372px, 100%); }
.view { min-height: 82px; }
.view p { margin-top: 4px; }
.pay { display: flex; align-items: center; gap: 18px; }
.solid { min-height: 50px; padding: 0 22px; border: 0; background: var(--ink); color: var(--paper); font-weight: 600; white-space: nowrap; transition: background .2s; }
.solid:hover:enabled { background: var(--accent); }
.solid:disabled { opacity: .35; }
.quiet { white-space: nowrap; padding: 0; border: 0; background: none; text-align: left; text-decoration: underline; text-decoration-thickness: 1px; text-underline-offset: 4px; }

.desk-enter-active { transition: transform .7s cubic-bezier(.16, 1, .3, 1); }
.desk-leave-active { transition: transform .35s ease-in; }
.desk-enter-from, .desk-leave-to { transform: translateY(100%); }

.done { position: fixed; inset: 0; display: grid; place-content: center; justify-items: center; gap: 22px; padding: 20px; background: rgb(0 0 0 / .45); color: #fff; animation: dim .5s backwards; }
@keyframes dim { from { background: transparent; } }
/* The ticket comes out of the machine line by line. */
.slot { width: min(480px, 100vw - 40px); overflow: hidden; border-top: 3px solid #fff; }
.fresh { animation: print 1.5s .25s steps(16) backwards; }
@keyframes print { from { transform: translateY(-101%); } }
.done > p, .after { animation: appear .5s 1.7s backwards; }
@keyframes appear { from { opacity: 0; } }
.after { display: flex; align-items: center; gap: 22px; }
.after a { color: inherit; text-underline-offset: 4px; text-decoration-thickness: 1px; }
.light { background: #fff; color: #16181d; }
.light:hover:enabled { background: #dcdcdc; }

@media (max-width: 1020px) {
  .desk { grid-template-columns: 1fr auto; gap: 18px 32px; }
  .choice { grid-column: 1 / -1; grid-template-columns: 1fr auto; width: 100%; align-items: center; }
  .view { min-height: 0; }
}
@media (max-width: 720px) {
  .desk { grid-template-columns: 1fr; gap: 12px; padding: 14px 16px 18px; }
  .show { display: grid; grid-template-columns: 1fr auto; align-items: baseline; }
  .show p { margin: 0; grid-row: 2; }
  h1, h2 { font-size: 22px; }
  .choice { grid-template-columns: 1fr; gap: 10px; }
  .view { min-height: 78px; }
}
@media (prefers-reduced-motion: reduce) {
  .fresh, .done, .done > p, .after { animation: none; }
  .desk-enter-active, .desk-leave-active { transition: none; }
}
</style>
