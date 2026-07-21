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
