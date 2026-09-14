<script setup lang="ts">
import { game } from "@colossi/arena";
import { ref } from "vue";

const dialog = ref<HTMLDialogElement>();
const address = ref("");
const answer = ref("");
const asking = ref(false);

function call() {
  answer.value = "";
  let url: URL;
  try {
    url = new URL(address.value);
  } catch {
    answer.value = "That is not an address";
    return;
  }
  if (!/^https?:$/.test(url.protocol)) {
    answer.value = "The address must start with http or https";
    return;
  }
  asking.value = true;
  game.send({
    type: "summon",
    address: url.href,
    done(error) {
      asking.value = false;
      answer.value = error ?? "";
      if (error) return;
      address.value = "";
      dialog.value?.close();
    },
  });
}
</script>

<template>
  <button class="open" type="button" @click="dialog?.showModal()">Summon</button>
  <dialog ref="dialog" aria-labelledby="summon-title" @click.self="dialog?.close()">
    <form novalidate @submit.prevent="call">
      <h2 id="summon-title">Summon a giant</h2>
      <p>Any giant with a federation manifest can join. It runs with full access to this page, so call only those you trust.</p>
      <label for="summon-address">Address of the manifest</label>
      <input id="summon-address" v-model="address" type="url" placeholder="https://…/mf-manifest.json" autocomplete="off" />
      <p class="answer" role="status">{{ answer }}</p>
      <div>
        <button class="call" type="submit" :disabled="asking">Summon it</button>
        <button type="button" @click="dialog?.close()">Never mind</button>
      </div>
    </form>
  </dialog>
</template>

<style scoped>
.open { pointer-events: auto; min-height: 44px; padding: 0 14px; border: 0; border-radius: 12px; background: #fff; font-weight: 600; }
dialog { width: min(480px, 100vw - 32px); padding: 0; border: 0; border-radius: 18px; background: #fff; color: var(--ink); pointer-events: auto; }
dialog[open] { animation: drop .35s cubic-bezier(.2, 1.5, .4, 1); }
dialog::backdrop { background: color-mix(in srgb, var(--ink) 55%, transparent); }
@keyframes drop { from { transform: translateY(-80px) rotate(-3deg); opacity: 0; } }
form { display: grid; gap: 10px; padding: 26px; }
h2 { margin: 0; font: 400 28px/1.1 var(--display); }
p { margin: 0; }
label { margin-top: 8px; font-weight: 600; }
input { min-width: 0; min-height: 48px; padding: 0 14px; border: 3px solid var(--ink); border-radius: 10px; background: #fff; user-select: text; -webkit-user-select: text; }
.answer { min-height: 1.4em; font-weight: 600; }
form div { display: flex; gap: 10px; }
form button { min-height: 48px; padding: 0 20px; border: 0; border-radius: 12px; background: #f1edf0; font-weight: 700; }
.call { background: var(--ink); color: #fff; }
@media (max-width: 900px) { .open { padding: 0 10px; font-size: 14px; } }
</style>
