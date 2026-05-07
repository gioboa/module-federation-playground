<script lang="ts">
  import { transport } from "@voltage/core";
  import type { Writable } from "svelte/store";
  import { DRUMS } from "./kit";
  import type { Grid } from "./module";

  let { grid, level, tone }: { grid: Writable<Grid>; level: Writable<number>; tone: Writable<number> } =
    $props();
  let playhead = $state(transport.playhead);

  $effect(() => transport.onChange(() => (playhead = transport.playhead)));
</script>

<div class="panel">
  {#each DRUMS as drum}
    <div class="row" role="group" aria-label={drum}>
      <span>{drum}</span>
      <div class="pads">
        {#each $grid[drum] as on, step}
          <button
            type="button"
            aria-label="{drum} step {step + 1}"
            aria-pressed={on}
            class={{ now: playhead === step, beat: step % 4 === 0 }}
            onclick={() => ($grid[drum][step] = !on)}
          ></button>
        {/each}
      </div>
    </div>
  {/each}
  <div class="knobs">
    <volt-knob label="Tone" min="0" max="1" value={$tone} onturn={(e: CustomEvent<number>) => ($tone = e.detail)}></volt-knob>
    <volt-knob label="Level" min="0" max="1" value={$level} onturn={(e: CustomEvent<number>) => ($level = e.detail)}></volt-knob>
  </div>
</div>

<style>
  .panel {
    display: grid;
    gap: 8px;
  }
  .row {
    display: grid;
    grid-template-columns: 40px 1fr;
    align-items: center;
    font-weight: 600;
    text-transform: capitalize;
  }
  .pads {
    display: grid;
    grid-template-columns: repeat(16, 1fr);
    gap: 3px;
  }
  button {
    height: 30px;
    padding: 0;
    border: 0;
    border-radius: 2px;
    background: #1c1b1a26;
    cursor: pointer;
    transition: transform 80ms;
  }
  .beat {
    background: #1c1b1a47;
  }
  button[aria-pressed="true"] {
    background: #1c1b1a;
  }
  .now {
    box-shadow: inset 0 0 0 2px #fff;
  }
  .now[aria-pressed="true"] {
    background: #d7331c;
    transform: scaleY(1.12);
  }
  .knobs {
    display: flex;
    gap: 10px;
    margin-top: 6px;
  }
</style>
