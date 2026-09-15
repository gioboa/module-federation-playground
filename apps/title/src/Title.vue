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
