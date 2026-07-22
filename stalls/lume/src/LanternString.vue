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
