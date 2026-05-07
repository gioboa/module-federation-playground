<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from "vue";
import { WAVES, type Params } from "./voice.ts";

const { params, analyser } = defineProps<{ params: Params; analyser: AnalyserNode }>();

const shapes: Record<Params["wave"], string> = {
  sawtooth: "M2 14 14 2v12L26 2v12",
  square: "M2 14V2h8v12h8V2h8v12",
  triangle: "M2 14 8 2l6 12 6-12 6 12",
  sine: "M2 8c3-9 6-9 9 0s6 9 9 0q3-9 6 0",
};
const knobs = [
  { key: "octave", label: "Octave", min: -2, max: 2, round: true },
  { key: "detune", label: "Detune", min: 0, max: 50, unit: " cents" },
  { key: "sub", label: "Sub", min: 0, max: 1 },
  { key: "decay", label: "Decay", min: 0.01, max: 1.2, curve: "log" },
  { key: "cutoff", label: "Cutoff", min: 60, max: 9000, curve: "log", unit: " Hz" },
  { key: "resonance", label: "Reso", min: 0, max: 20 },
  { key: "sweep", label: "Sweep", min: 0, max: 1 },
] as const;

const trace = ref("M0 30H240");
let frame = 0;

function draw() {
  const samples = new Float32Array(analyser.fftSize);
  analyser.getFloatTimeDomainData(samples);
  // Start at a rising edge so the wave stands still.
  let start = 1;
  while (start < 500 && !(samples[start - 1] <= 0 && samples[start] > 0)) start++;
  let path = "";
  for (let i = 0; i <= 120; i++) {
    const y = 30 - Math.max(-1, Math.min(1, samples[start + i * 4] ?? 0)) * 28;
    path += `${i ? "L" : "M"}${i * 2} ${y.toFixed(1)}`;
  }
  trace.value = path;
  frame = requestAnimationFrame(draw);
}
onMounted(draw);
onBeforeUnmount(() => cancelAnimationFrame(frame));

function turn(knob: (typeof knobs)[number], event: Event) {
  const { detail } = event as CustomEvent<number>;
  params[knob.key] = "round" in knob ? Math.round(detail) : detail;
}
</script>

<template>
  <div class="panel">
    <svg class="trace" viewBox="0 0 240 60" preserveAspectRatio="none" aria-hidden="true">
      <path :d="trace" />
    </svg>
    <div class="waves" role="radiogroup" aria-label="Waveform">
      <button
        v-for="wave in WAVES"
        :key="wave"
        type="button"
        role="radio"
        :aria-checked="params.wave === wave"
        :aria-label="wave"
        @click="params.wave = wave"
      >
        <svg viewBox="0 0 28 16" aria-hidden="true"><path :d="shapes[wave]" /></svg>
      </button>
    </div>
    <div class="knobs">
      <volt-knob
        v-for="knob in knobs"
        :key="knob.key"
        :label="knob.label"
        :min="knob.min"
        :max="knob.max"
        :curve="'curve' in knob ? knob.curve : undefined"
        :unit="'unit' in knob ? knob.unit : undefined"
        :value="params[knob.key]"
        @turn="turn(knob, $event)"
      />
    </div>
  </div>
</template>

<style scoped>
.panel {
  display: grid;
  gap: 12px;
}
.trace {
  width: 100%;
  height: 52px;
  border-radius: 3px;
  background: #10204d;
}
.trace path {
  fill: none;
  stroke: #ffd23f;
  stroke-width: 2;
  vector-effect: non-scaling-stroke;
}
.waves {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 4px;
}
.waves button {
  padding: 7px 0;
  border: 0;
  border-radius: 3px;
  background: #0003;
  color: inherit;
  cursor: pointer;
}
.waves button[aria-checked="true"] {
  background: #fff;
  color: #1f3fa8;
}
.waves svg {
  display: block;
  width: 28px;
  margin: auto;
}
.waves path {
  fill: none;
  stroke: currentColor;
  stroke-width: 2;
}
.knobs {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 10px 4px;
}
</style>
