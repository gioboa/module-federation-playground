<script lang="ts">
  import { game } from "@colossi/arena";
  import { onDestroy } from "svelte";
  import { fade } from "svelte/transition";
  import Ending from "./Ending.svelte";
  import Intro from "./Intro.svelte";

  let state = $state.raw(game.get());
  onDestroy(game.watch((next) => (state = next)));
  const giant = $derived(state.giants[state.selected]);
  const left = (phase: number) => (phase < state.phase ? 0 : phase === state.phase ? state.health : 1);
</script>

{#if giant && state.screen === "intro"}
  <Intro title={giant.title} epithet={giant.epithet} />
{/if}

{#if giant && state.screen === "fight"}
  <div class="fight" in:fade={{ duration: 250 }}>
    <div class="giant">
      <p>{giant.title}</p>
      <div class="phases" role="progressbar" aria-label="Health of {giant.title}" aria-valuemin="0" aria-valuemax={state.phases}
        aria-valuenow={Number((state.phases - state.phase - 1 + state.health).toFixed(2))}>
        {#each { length: state.phases }, i}
          <span class="phase"><i style:scale="{left(i)} 1"></i><b style:scale="{left(i)} 1"></b></span>
        {/each}
      </div>
    </div>
    <p class="score" aria-label="Score">{state.score.toLocaleString("en")}</p>
    <div class="lives" role="img" aria-label={state.assist ? "Assist is on" : `${state.hp} of ${state.maxHp} lives`}>
      {#each { length: state.maxHp }, i}
        <svg viewBox="0 0 32 32" class={{ gone: i >= state.hp }}><path d="M14 1h4v7h-4zM2 12c0-4 6-6 14-6s14 2 14 6c0 7-9 9-14 19C11 21 2 19 2 12z" /></svg>
      {/each}
    </div>
    <div class={["dash", { ready: state.dash === 1 }]} style:--full={state.dash} aria-hidden="true"><span>Dash</span></div>
  </div>
{/if}

{#if giant && (state.screen === "won" || state.screen === "lost")}
  <Ending {state} {giant} />
{/if}
