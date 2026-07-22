<script setup lang="ts">
import { basket, euro, picture } from "@bancarelle/market";
import { computed, ref } from "vue";
import { type Form, FORMS, lantern, type Paper, PAPERS } from "./lanterns.ts";

const form = ref<Form>("Moon");
const paper = ref<Paper>("Saffron");
const lit = ref(true);
const pulls = ref(0);

const color = computed(() => PAPERS[paper.value]);
const drawing = computed(() => lantern(form.value, paper.value, lit.value));

function pullCord() {
  lit.value = !lit.value;
  pulls.value++;
}

function buy() {
  basket.add({
    id: `lume:${form.value}:${paper.value}`,
    stall: "Lume",
    title: `${form.value} lantern`,
    detail: paper.value,
    price: FORMS[form.value].price,
    picture: picture(`<svg viewBox="0 0 80 84">${lantern(form.value, paper.value)}</svg>`),
    data: { form: form.value, paper: paper.value },
  });
}
</script>

<template>
  <div class="lume" :class="{ lit }" :style="{ '--paper-color': color }">
    <div class="booth">
      <div :key="pulls" class="swing">
        <svg viewBox="0 0 80 84" aria-hidden="true" v-html="drawing" />
        <button class="cord" type="button" :aria-pressed="lit" @click="pullCord">
          <span>{{ lit ? "Switch off" : "Switch on" }}</span>
        </button>
      </div>
    </div>

    <div class="choices">
      <fieldset class="forms">
        <legend>Form</legend>
        <label v-for="(details, name) in FORMS" :key="name">
          <input v-model="form" type="radio" name="lume-form" :value="name" />
          <svg viewBox="0 0 80 84" aria-hidden="true"><path :d="details.path" /></svg>
          {{ name }}
        </label>
      </fieldset>
      <fieldset class="papers">
        <legend>Paper</legend>
        <label v-for="(value, name) in PAPERS" :key="name">
          <input v-model="paper" type="radio" name="lume-paper" :value="name" />
          <i :style="{ background: value }" />{{ name }}
        </label>
      </fieldset>
      <button class="buy" type="button" @click="buy">
        Hang it up <b>{{ euro(FORMS[form].price) }}</b>
      </button>
    </div>
  </div>
</template>

<style scoped>
.lume { height: 100%; display: grid; grid-template-rows: minmax(0, 1fr) auto; }
.booth {
  position: relative;
  display: grid;
  justify-items: center;
  background: #3a2a4d;
  transition: background .4s;
}
.lit .booth { background: radial-gradient(circle at 50% 46%, color-mix(in srgb, var(--paper-color) 62%, #3a2a4d), #3a2a4d 62%); }
.swing { position: relative; height: 100%; display: grid; transform-origin: 50% 0; animation: swing 1.8s ease-out; }
.swing svg { height: calc(100% - 44px); max-height: 270px; }
@keyframes swing { 15% { rotate: 6deg; } 40% { rotate: -4deg; } 65% { rotate: 2deg; } 85% { rotate: -1deg; } }
.cord { position: absolute; bottom: 0; left: 50%; translate: -50%; min-height: 44px; padding: 0 16px; border: 0; background: none; color: #fff; font-weight: 600; white-space: nowrap; }
.cord span { border-bottom: 2px solid var(--paper-color); }
