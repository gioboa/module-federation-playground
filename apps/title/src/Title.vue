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
