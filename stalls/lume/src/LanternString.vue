<script setup lang="ts">
import { basket } from "@bancarelle/market";
import { computed, onUnmounted, shallowRef } from "vue";
import { isForm, isPaper, lantern } from "./lanterns.ts";

const MOST = 14;

const items = shallowRef(basket.items());
onUnmounted(basket.subscribe(() => (items.value = basket.items())));

/** One lantern for each that was bought, along a wire that sags in the middle. */
const hanging = computed(() => {
  const bought = items.value
    .flatMap(({ id, quantity, data }) =>
      isForm(data?.form) && isPaper(data?.paper)
        ? Array.from({ length: Math.min(quantity, MOST) }, (_, i) => ({ key: `${id}:${i}`, svg: lantern(data.form as never, data.paper as never) }))
        : [],
    )
    .slice(0, MOST);
  return bought.map((one, i) => {
    const x = (i + 1) / (bought.length + 1);
    return { ...one, style: { left: `${x * 100}%`, top: `${sag(x)}px`, animationDelay: `${i * -0.7}s` } };
  });
});

const sag = (x: number) => 4 + 36 * 4 * x * (1 - x);
</script>

<template>
  <div v-if="hanging.length" class="string" role="img" :aria-label="`${hanging.length} ${hanging.length === 1 ? 'lantern' : 'lanterns'} across the street`">
    <svg class="wire" viewBox="0 0 100 80" preserveAspectRatio="none">
      <path d="M0 4Q50 76 100 4" vector-effect="non-scaling-stroke" />
    </svg>
    <TransitionGroup name="hang">
      <svg v-for="one in hanging" :key="one.key" class="lantern" viewBox="0 0 80 84" :style="one.style" v-html="one.svg" />
    </TransitionGroup>
  </div>
</template>

<style scoped>
.string { position: absolute; inset: 0; }
.wire { position: absolute; width: 100%; height: 80px; fill: none; stroke: #4a3a20; stroke-width: 2; }
.lantern { position: absolute; width: 64px; margin-left: -32px; transform-origin: 50% 0; animation: sway 5s ease-in-out infinite alternate; }
.hang-enter-active { transition: scale .5s cubic-bezier(.3, 1.6, .5, 1); }
.hang-enter-from { scale: 0; }
@keyframes sway { from { rotate: -4deg; } to { rotate: 4deg; } }
</style>
