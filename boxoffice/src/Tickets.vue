<script setup lang="ts">
import TicketCard from "./TicketCard.vue";
import { useCinema } from "./state.ts";

const state = useCinema();
</script>

<template>
  <div class="tickets">
    <TicketCard v-for="ticket in state.tickets" :key="ticket.id" :ticket="ticket" />
  </div>
</template>

<style scoped>
.tickets { display: grid; gap: 18px; }
.tickets > * { outline: 1px solid color-mix(in srgb, var(--ink) 25%, transparent); }
</style>
