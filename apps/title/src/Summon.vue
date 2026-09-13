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
