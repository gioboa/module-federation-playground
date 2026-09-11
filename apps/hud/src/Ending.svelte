<script lang="ts">
  import { type GameState, game } from "@colossi/arena";

  const { state, giant }: { state: GameState; giant: GameState["giants"][number] } = $props();
  const won = $derived(state.screen === "won");
  const word = $derived(won ? "Toppled!" : "Out of spin");
  const card = $derived(state.weapons.find(({ id }) => id === giant.id));
  const held = $derived(state.weapon === giant.id);
  const time = $derived(`${Math.floor(state.seconds / 60)}:${String(state.seconds % 60).padStart(2, "0")}`);
</script>

<div class={["ending", { won }]}>
  <h2 aria-label={word}>
    {#each word as letter, i}<span aria-hidden="true" style:--i={i}>{letter === " " ? "\u00a0" : letter}</span>{/each}
  </h2>
  <dl>
    <div><dt>Score</dt><dd>{state.score.toLocaleString("en")}</dd></div>
    <div><dt>Time</dt><dd>{time}</dd></div>
    <div><dt>Close calls</dt><dd>{state.grazes}</dd></div>
  </dl>
  {#if won && card}
    <div class="prize">
      <i style:background={card.color}></i>
      <p><b>{card.name}</b> {giant.title} left it behind.</p>
      <button type="button" disabled={held} onclick={() => game.send({ type: "wield", weapon: held ? "" : card.id })}>{held ? "In your hand" : "Pick it up"}</button>
    </div>
  {/if}
  <div class="next">
    {#if won}
      <button class="main" type="button" onclick={() => game.send({ type: "leave" })}>Next giant</button>
      <button type="button" onclick={() => game.send({ type: "again" })}>Rematch</button>
    {:else}
      <button class="main" type="button" onclick={() => game.send({ type: "again" })}>Try again</button>
      <button type="button" onclick={() => game.send({ type: "leave" })}>Back to the giants</button>
    {/if}
  </div>
</div>

<style>
  .ending { position: absolute; inset: 0; display: grid; place-content: center; justify-items: center; gap: 22px; padding: 20px; color: var(--ink); animation: appear .4s .5s backwards; }
  .won { animation-delay: 1.3s; }
  .won h2 span { animation-delay: calc(1.3s + var(--i) * 60ms); }
  @keyframes appear { from { opacity: 0; } }
  h2 { display: flex; margin: 0; font: 400 clamp(44px, 11vw, 140px) / 1.05 var(--display); color: #fff; text-shadow: var(--outline); }
  h2 span { animation: pop .5s calc(.5s + var(--i) * 45ms) cubic-bezier(.2, 1.8, .4, 1) backwards; }
  @keyframes pop { from { transform: scale(0) rotate(-40deg); } }

  dl { display: flex; margin: 0; background: #fff; border-radius: 14px; }
  dl div { min-width: 118px; padding: 14px 20px; text-align: center; }
  dt { font-size: 15px; }
  dd { margin: 0; font: 400 26px/1.2 var(--display); font-variant-numeric: tabular-nums; }

  .prize { display: flex; align-items: center; gap: 16px; padding: 12px 14px; border-radius: 14px; background: var(--ink); color: #fff; }
  .prize i { width: 44px; aspect-ratio: 1; border: 6px solid #fff; border-radius: 50%; }
  .prize p { margin: 0; }
  .prize b { display: block; font-size: 18px; }

  button { pointer-events: auto; min-height: 48px; padding: 0 22px; border: 0; border-radius: 12px; background: #fff; color: var(--ink); font-weight: 700; }
  button:hover:enabled { background: #ffe9a8; }
  button:disabled { cursor: default; opacity: .75; }
  .next { display: flex; flex-wrap: wrap; justify-content: center; gap: 12px; }
  .main { min-height: 60px; padding: 0 34px; background: #d62f18; color: #fff; font-size: 20px; }
  .main:hover:enabled { background: #b52410; }

  @media (max-width: 640px) {
    dl div { min-width: 0; padding: 12px 14px; }
    dd { font-size: 20px; }
    .prize { flex-wrap: wrap; }
  }
  @media (prefers-reduced-motion: reduce) {
    .ending, h2 span { animation: none; }
  }
</style>
