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
