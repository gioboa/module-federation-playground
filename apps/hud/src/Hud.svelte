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

<style>
  p { margin: 0; }
  .fight { position: absolute; inset: 0; color: var(--ink); }
  .giant { position: absolute; top: max(18px, env(safe-area-inset-top)); left: 50%; translate: -50%; width: min(560px, 100vw - 32px); }
  .giant p { font: 400 clamp(20px, 3vw, 30px) / 1.2 var(--display); text-align: center; color: #fff; text-shadow: var(--thick-outline); }
  .phases { display: flex; gap: 6px; margin-top: 4px; }
  .phase { position: relative; flex: 1; height: 20px; overflow: hidden; border: 4px solid var(--ink); border-radius: 12px; background: #fff; }
  .phase > * { position: absolute; inset: 0; transform-origin: 0 50%; }
  /* The pale bar follows the real one, so that every hit can be seen. */
  .phase i { background: #ffb7a8; transition: scale .7s .15s ease-out; }
  .phase b { background: #ff4b33; }

  .score { color: #fff; text-shadow: var(--thick-outline); position: absolute; top: max(20px, env(safe-area-inset-top)); right: 24px; font: 400 26px/1.2 var(--display); font-variant-numeric: tabular-nums; }
  .lives { position: absolute; left: 24px; bottom: max(22px, env(safe-area-inset-bottom)); display: flex; gap: 6px; }
  .lives svg { width: 38px; fill: #ff4b33; stroke: var(--ink); stroke-width: 2.5; stroke-linejoin: round; transition: scale .4s cubic-bezier(.5, -1, .6, 1), rotate .4s; }
  .lives .gone { scale: .55; rotate: 80deg; fill: none; }

  .dash {
    position: absolute;
    right: 24px;
    bottom: max(20px, env(safe-area-inset-bottom));
    width: 68px;
    aspect-ratio: 1;
    display: grid;
    place-items: center;
    border-radius: 50%;
    background: conic-gradient(var(--ink) calc(var(--full) * 1turn), rgb(255 255 255 / .55) 0);
    font-size: 14px;
    font-weight: 700;
  }
  .dash span { width: 52px; aspect-ratio: 1; display: grid; place-items: center; border-radius: 50%; background: #fff; }
  .dash.ready { animation: ready .3s ease-out; }
  @keyframes ready { 50% { scale: 1.18; } }

  @media (max-width: 640px) {
    .score { top: 86px; right: 50%; translate: 50%; font-size: 20px; }
    .lives svg { width: 30px; }
  }
</style>
