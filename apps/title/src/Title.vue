<script setup lang="ts">
import { game } from "@colossi/arena";
import { computed, onMounted, onUnmounted, shallowRef } from "vue";
import Summon from "./Summon.vue";

const state = shallowRef(game.get());
const giant = computed(() => state.value.giants[state.value.selected]);
const best = computed(() => state.value.best[giant.value?.id ?? ""]);
const step = (by: number) => game.send({ type: "select", step: by });
const start = () => game.send({ type: "start" });

function keys(event: KeyboardEvent) {
  if (state.value.screen !== "title" || event.target instanceof HTMLInputElement) return;
  if (event.code === "ArrowLeft") step(-1);
  else if (event.code === "ArrowRight") step(1);
  // On a button, Enter already means that button.
  else if (event.code === "Enter" && !(event.target instanceof HTMLButtonElement)) start();
}

let leave: () => void;
onMounted(() => {
  leave = game.watch((next) => (state.value = next));
  addEventListener("keydown", keys);
});
onUnmounted(() => {
  leave();
  removeEventListener("keydown", keys);
});
</script>

<template>
  <Transition name="curtain">
    <main v-if="giant && state.screen === 'title'">
      <header>
        <h1>Colossi</h1>
        <div class="switches">
          <button type="button" role="switch" :aria-checked="state.sound" @click="game.send({ type: 'sound', on: !state.sound })">Sound</button>
          <button type="button" role="switch" :aria-checked="state.assist" title="Nothing hurts you, and your shots hit harder" @click="game.send({ type: 'assist', on: !state.assist })">Assist</button>
          <Summon />
        </div>
      </header>

      <button class="arrow left" type="button" aria-label="Previous giant" @click="step(-1)"><svg viewBox="0 0 40 40"><path d="M27 5L10 20l17 15z" /></svg></button>
      <button class="arrow right" type="button" aria-label="Next giant" @click="step(1)"><svg viewBox="0 0 40 40"><path d="M13 5l17 15-17 15z" /></svg></button>

      <footer>
        <div class="rack" role="radiogroup" aria-label="Weapon">
          <button
            v-for="weapon in state.weapons"
            :key="weapon.id"
            type="button"
            role="radio"
            :aria-checked="weapon.id === state.weapon"
            @click="game.send({ type: 'wield', weapon: weapon.id })"
          >
            <i :style="{ background: weapon.color }" />{{ weapon.name }}
          </button>
        </div>

        <Transition name="card" mode="out-in">
          <section :key="giant.id" class="card" aria-live="polite">
            <h2>{{ giant.title }}</h2>
            <p>{{ state.arrival === "missing" ? "Did not turn up." : giant.epithet }}</p>
            <button v-if="state.arrival === 'missing'" class="fight" type="button" @click="game.send({ type: 'retry' })">Call again</button>
            <button v-else class="fight" type="button" :disabled="state.arrival !== 'here'" @click="start">{{ state.arrival === "here" ? "Fight" : "Coming…" }}</button>
          </section>
        </Transition>

        <div class="roster">
          <ol>
            <li v-for="(one, i) in state.giants" :key="one.id" :class="{ here: i === state.selected, beaten: state.beaten.includes(one.id) }" :style="{ '--own': one.world.bullet }">
              <button type="button" :aria-label="one.title + (state.beaten.includes(one.id) ? ', beaten' : '')" :aria-current="i === state.selected" @click="step(i - state.selected)" />
            </li>
          </ol>
          <p v-if="best">Best {{ best.toLocaleString("en") }}</p>
          <p v-else>Arrows or WASD to move, Space to dash</p>
        </div>
      </footer>
    </main>
  </Transition>
</template>

<style scoped>
main { position: absolute; inset: 0; color: var(--ink); }
h1, h2, p, ol { margin: 0; }
button { pointer-events: auto; border: 0; background: none; font-weight: 600; }

header { display: flex; justify-content: space-between; align-items: center; gap: 16px; padding: max(18px, env(safe-area-inset-top)) 28px 0; }
h1 { font: 400 clamp(26px, 4vw, 44px) / 1.1 var(--display); color: #fff; text-shadow: var(--thick-outline); }
.switches { display: flex; gap: 8px; }
[role="switch"] { display: flex; align-items: center; gap: 8px; min-height: 44px; padding: 0 14px; border-radius: 12px; background: #fff; }
[role="switch"]::before { content: ""; width: 16px; height: 16px; border: 3px solid var(--ink); border-radius: 50%; transition: background .15s; }
[aria-checked="true"]::before { background: var(--ink); }

.arrow { position: absolute; top: 50%; width: 76px; height: 76px; margin-top: -60px; padding: 0; transition: translate .2s cubic-bezier(.3, 2, .5, 1); }
.arrow svg { width: 100%; fill: #fff; stroke: var(--ink); stroke-width: 3; stroke-linejoin: round; }
.left { left: 20px; }
.right { right: 20px; }
.left:hover { translate: -8px; }
.right:hover { translate: 8px; }

footer { position: absolute; inset: auto 0 0; display: grid; grid-template-columns: 1fr auto 1fr; align-items: end; gap: 24px; padding: 0 28px max(26px, env(safe-area-inset-bottom)); }
.card { display: grid; justify-items: center; gap: 6px; text-align: center; }
h2 { font: 400 clamp(40px, 7vw, 92px) / 1 var(--display); color: #fff; text-shadow: var(--outline); }
.card p { padding: 4px 14px; background: #fff; border-radius: 8px; font-size: 18px; font-weight: 600; }
.fight { min-width: 220px; min-height: 64px; margin-top: 10px; padding: 0 34px; border-radius: 16px; background: var(--ink); color: #fff; font: 400 26px/1 var(--display); transition: scale .2s cubic-bezier(.3, 2, .5, 1); }
.fight:hover:enabled { scale: 1.06; }
.fight:disabled { cursor: default; opacity: .7; }

.rack { display: grid; justify-items: start; gap: 6px; }
.rack button { display: flex; align-items: center; gap: 10px; min-height: 44px; padding: 0 16px 0 10px; border-radius: 12px; background: rgb(255 255 255 / .7); }
.rack button:hover { background: #fff; }
.rack [aria-checked="true"] { background: var(--ink); color: #fff; }
.rack i { width: 24px; height: 24px; border: 4px solid #fff; border-radius: 50%; box-shadow: 0 0 0 2px var(--ink); }

.roster { justify-self: end; display: grid; justify-items: end; gap: 8px; font-weight: 600; }
.roster p { white-space: nowrap; padding: 4px 12px; border-radius: 8px; background: rgb(255 255 255 / .85); font-size: 15px; }
ol { display: flex; gap: 2px; padding: 0; list-style: none; }
li button { position: relative; width: 44px; height: 44px; padding: 0; }
li button::before { content: ""; position: absolute; inset: 10px; border: 4px solid var(--ink); border-radius: 50%; background: #fff; transition: inset .25s cubic-bezier(.3, 2, .5, 1); }
li.beaten button::before { background: var(--own); }
li.here button::before { inset: 3px; }

.curtain-enter-active, .curtain-leave-active { transition: opacity .3s; }
.curtain-enter-from, .curtain-leave-to { opacity: 0; }
.card-enter-active { transition: transform .4s cubic-bezier(.2, 1.7, .4, 1), opacity .15s; }
.card-leave-active { transition: transform .13s ease-in, opacity .13s; }
.card-enter-from { transform: translateY(50px) rotate(-3deg) scale(.85); opacity: 0; }
.card-leave-to { transform: translateY(30px) scale(.9); opacity: 0; }

@media (max-width: 900px) {
  header { padding: max(12px, env(safe-area-inset-top)) 14px 0; }
  .switches { gap: 4px; }
  [role="switch"] { padding: 0 10px; font-size: 14px; }
  footer { grid-template-columns: 1fr; justify-items: center; gap: 12px; padding-inline: 14px; }
  .rack { order: 1; display: flex; flex-wrap: wrap; justify-content: center; }
  .roster { order: -1; justify-self: center; justify-items: center; }
  .roster p { display: none; }
  .arrow { width: 56px; height: 56px; }
  .left { left: 6px; }
  .right { right: 6px; }
}
@media (max-width: 520px) {
  header { flex-direction: column; gap: 8px; }
  .rack button { min-height: 40px; padding: 0 12px 0 8px; font-size: 14px; }
}
@media (prefers-reduced-motion: reduce) {
  * { transition-duration: .01ms !important; }
}
</style>
