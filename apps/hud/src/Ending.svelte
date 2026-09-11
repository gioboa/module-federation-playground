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
