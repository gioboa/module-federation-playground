<script setup>
import { computed, onUnmounted, shallowRef } from "vue";
const { store } = defineProps(["store"]);
const state = shallowRef(store.get());
const progress = shallowRef(0);
let frame;
const unsubscribe = store.listen((next) => {
  const launch = next.run !== state.value.run;
  state.value = next;
  cancelAnimationFrame(frame);
  progress.value = 0;
  if (!launch) return;
  const start = performance.now();
  function animate(now) {
    progress.value = Math.max(0, Math.min(1, (now - start) / 3000));
    if (progress.value < 1) frame = requestAnimationFrame(animate);
  }
  frame = requestAnimationFrame(animate);
});
onUnmounted(() => {
  unsubscribe();
  cancelAnimationFrame(frame);
});
const path = computed((previous) => {
  const { angle, speed, planet } = state.value;
  const theta = (angle * Math.PI) / 180;
  const vertical = speed * Math.sin(theta);
  const duration = (2 * vertical) / planet.gravity;
  const range = speed * Math.cos(theta) * duration;
  const height = vertical ** 2 / (2 * planet.gravity);
  // Keep a common scale for nearby trajectories. Zoom back in below 40% occupancy.
  const minimum = 28 * Math.max(range / 560, height / 215);
  const magnitude = 10 ** Math.floor(Math.log10(minimum));
  const grid =
    previous && minimum <= previous.grid && minimum >= previous.grid * 0.4
      ? previous.grid
      : magnitude *
        [1, 2, 2.5, 5, 10].find((step) => step * magnitude >= minimum);
  const scale = 28 / grid;
  const w = range * scale,
    h = height * scale;
  return {
    grid,
    duration,
    height,
    range,
    w,
    h,
    curve: "M 25 245 q " + w / 2 + " " + -2 * h + " " + w + " 0",
  };
});
</script>
<template>
  <div class="plot">
    <div class="caption">
      <span>Flight path</span
      ><span>{{
        progress === 0 ? "Ready" : progress === 1 ? "Landed" : "In flight"
      }}</span>
    </div>
    <svg viewBox="0 0 610 270" role="img" aria-label="Predicted trajectory">
      <defs>
        <pattern id="grid" width="28" height="28" patternUnits="userSpaceOnUse">
          <path d="M28 0H0V28" fill="none" stroke="#ffffff22" />
        </pattern>
        <linearGradient id="fade" x2="0" y2="1">
          <stop stop-color="#ffb66c" stop-opacity=".24" />
          <stop offset="1" stop-color="#ffb66c" stop-opacity=".01" />
        </linearGradient>
      </defs>
      <rect width="610" height="245" fill="url(#grid)" />
      <text x="605" y="266" text-anchor="end" fill="#bec6d1" font-size="15">
        {{ Number(path.grid.toPrecision(3)) }} m / cell
      </text>
      <path d="M0 245H610" stroke="#ffffff70" />
      <path
        :d="path.curve"
        fill="url(#fade)"
        stroke="#ffb66c"
        stroke-dasharray="6 6"
        stroke-width="2"
      />
      <path
        v-if="progress"
        :d="path.curve"
        pathLength="1"
        :stroke-dasharray="progress + ' 1'"
        fill="none"
        stroke="#fff5c3"
        stroke-width="2"
        style="filter: drop-shadow(0 0 4px #ff8a40)"
      />
      <circle :cx="25 + path.w" cy="245" r="5" fill="#ffb66c" />
      <circle
        :cx="25 + progress * path.w"
        :cy="245 - 4 * path.h * progress * (1 - progress)"
        r="7"
        fill="white"
        style="filter: drop-shadow(0 0 7px orange)"
      />
    </svg>
    <div class="stats">
      <div
        v-for="[title, value, unit] in [
          ['Range', path.range, 'm'],
          ['Peak', path.height, 'm'],
          ['Flight time', path.duration, 's'],
        ]"
        :key="title"
      >
        {{ title }}<output>{{ value.toFixed(1) }} {{ unit }}</output>
      </div>
    </div>
    <div class="note">Uniform gravity · No drag · Playback in 3 s</div>
  </div>
</template>
<style scoped>
.plot {
  padding: 5%;
  border: 1px solid #ffffff24;
  background: #10141daa;
  border-radius: 22px;
}
.caption,
.stats {
  display: flex;
  justify-content: space-between;
  color: #bbc1cc;
}
.caption {
  font: 13px "Space Mono";
  letter-spacing: 1px;
  text-transform: uppercase;
}
.caption span + span {
  color: #ffb66c;
}
svg {
  width: 100%;
  height: auto;
  max-height: 34vh;
  margin: 4% 0;
}
output {
  display: block;
  color: white;
  font: clamp(14px, 1.6vw, 27px) "Space Mono";
}
.note {
  font-size: 12px;
  color: #a6acb6;
  margin-top: 4%;
}
@media (max-width: 720px) {
  .stats,
  .caption,
  .note {
    font-size: 11px;
  }
  svg {
    max-height: 19vh;
  }
}
</style>
