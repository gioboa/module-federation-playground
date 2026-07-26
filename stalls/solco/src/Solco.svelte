<script lang="ts">
  import { basket, euro, picture } from "@bancarelle/market";
  import { onDestroy } from "svelte";
  import { createPlayer } from "./player.ts";
  import { BEATS, isEdited, PRESSING, RECORDS, ROWS, sleeve, toggle, type Tune } from "./records.ts";

  let chosen = $state(0);
  let tunes = $state.raw<readonly Tune[]>(RECORDS.map((record) => record.tune));
  let playing = $state(false);
  let beat = $state(-1);

  const record = $derived(RECORDS[chosen]);
  const tune = $derived(tunes[chosen]);
  const edited = $derived(isEdited(record, tune));
  const price = $derived(record.price + (edited ? PRESSING : 0));

  const player = createPlayer(() => ({ record, tune }), (now) => (beat = now));
  onDestroy(player.dispose);

  function press() {
    playing = !playing;
    if (playing) void player.play();
    else player.stop();
  }

  function change(next: Tune) {
    tunes = tunes.map((old, i) => (i === chosen ? next : old));
  }

  function buy() {
    basket.add({
      id: `solco:${record.title}:${edited ? tune.join("") : "original"}`,
      stall: "Solco",
      title: record.title,
      detail: edited ? "Your own version" : record.artist,
      price,
      picture: picture(sleeve(record, tune)),
    });
  }
</script>

<div class="solco" style:--record={record.color} style:--turn="{(60 / record.bpm) * 4}s">
  <div class="deck">
    <button class="disc" type="button" aria-label={playing ? "Stop the record" : "Play the record"} aria-pressed={playing} onclick={press}>
      <span class={["platter", { playing }]}></span>
      <span class={["icon", { stop: playing }]}></span>
    </button>
    <svg class={["arm", { playing }]} viewBox="0 0 40 160" aria-hidden="true">
      <circle cx="28" cy="14" r="12" /><path d="M28 14v96l-14 32" /><path class="head" d="M8 138l12 5-6 14-12-5z" />
    </svg>
    <div class="now">
      <h3>{record.title}</h3>
      <p>{record.artist}</p>
      <p>{record.bpm} bpm</p>
    </div>
  </div>
