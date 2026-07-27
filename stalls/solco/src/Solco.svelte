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

  <div class="grid" role="group" aria-label="Tune">
    {#each ROWS as row, r}
      <span class="note">{row}</span>
      {#each { length: BEATS }, b}
        <button
          type="button"
          class={{ on: tune[r][b] === "x", now: beat === b, bar: b % 4 === 0 }}
          aria-label="{row}, beat {b + 1}"
          aria-pressed={tune[r][b] === "x"}
          onclick={() => change(toggle(tune, r, b))}
        ></button>
      {/each}
    {/each}
  </div>

  <div class="bottom">
    <div class="sleeves" role="group" aria-label="Records">
      {#each RECORDS as other, i}
        <button type="button" style:background={other.color} aria-label={other.title} aria-pressed={i === chosen} onclick={() => (chosen = i)}></button>
      {/each}
    </div>
    <button class="undo" type="button" disabled={!edited} onclick={() => change(record.tune)}>Original tune</button>
    <button class="buy" type="button" onclick={buy}>{edited ? "Press it" : "Take it"} <b>{euro(price)}</b></button>
  </div>
</div>

<style>
  .solco { height: 100%; display: grid; grid-template-rows: minmax(0, 1fr) auto auto; background: #fff; }
  .deck { position: relative; display: flex; align-items: center; gap: 56px; padding: 18px 28px; background: #dbe5fa; overflow: hidden; }

  .disc {
    flex: none;
    width: 216px;
    aspect-ratio: 1;
    padding: 0;
    border: 0;
    border-radius: 50%;
    display: grid;
    place-items: center;
    background: none;
  }
  .disc > * { grid-area: 1 / 1; }
  .platter {
    width: 100%;
    height: 100%;
    border-radius: 50%;
    background:
      linear-gradient(#fff 0 0) 50% calc(50% - 27px) / 26px 5px no-repeat,
      radial-gradient(var(--record) 38px, transparent 39px),
      conic-gradient(from 20deg, transparent 0 8%, rgb(255 255 255 / .16) 12%, transparent 17% 50%, rgb(255 255 255 / .16) 62%, transparent 67%),
      repeating-radial-gradient(#1d1b22 0 2px, #2c2932 3px 4px);
  }
  .playing.platter { animation: turn var(--turn) linear infinite; }
  .icon { position: relative; width: 0; border: solid transparent; border-width: 11px 0 11px 18px; border-left-color: #1d1b22; translate: 3px; }
  .icon.stop { width: 18px; height: 18px; border: 0; background: #1d1b22; translate: 0; }
  @keyframes turn { to { rotate: 1turn; } }

  .arm { position: absolute; left: 226px; top: 14px; height: 176px; fill: #8b97b5; transform-origin: 70% 9%; rotate: -12deg; transition: rotate .5s; pointer-events: none; }
  .arm.playing { rotate: 14deg; }
  .arm path { fill: none; stroke: #5e6a88; stroke-width: 5; stroke-linejoin: round; }
  .arm .head { fill: #1b2f63; stroke: none; }
  .now { min-width: 0; }
  h3 { margin: 0; font: 400 34px/1.15 "Shrikhand", Georgia, serif; color: #1b2f63; }
  p { margin: 0; }

  .grid { display: grid; grid-template-columns: 52px repeat(16, minmax(0, 1fr)); gap: 3px; padding: 16px 24px 0; }
  .note { align-self: center; font-size: 14px; font-weight: 600; }
  .grid button { height: 26px; padding: 0; border: 0; border-radius: 3px; background: #e6ebf6; }
  .grid button.bar { background: #cfd8ec; }
  .grid button:hover { background: #b9c6e4; }
  .grid button.on { background: var(--record); }
  .grid button.now { box-shadow: inset 0 0 0 2px #1b2f63; }

  .bottom { display: flex; align-items: center; gap: 14px; padding: 16px 24px 24px; }
  .sleeves { display: flex; gap: 8px; }
  .sleeves button { width: 44px; height: 44px; border: 0; border-radius: 3px; }
  .sleeves button[aria-pressed="true"] { box-shadow: 0 0 0 3px #fff, 0 0 0 6px #1b2f63; }
  .undo { min-height: 44px; margin-left: 4px; padding: 0 8px; border: 0; background: none; text-decoration: underline; text-underline-offset: 3px; }
  .undo:disabled { opacity: 0; }
  .buy { flex: 1; display: flex; justify-content: space-between; align-items: center; min-height: 52px; padding: 0 18px; border: 0; border-radius: 6px; background: #1b2f63; color: #fff; font-weight: 600; }
  .buy:hover { background: #28448d; }
  .buy b { font-size: 18px; font-variant-numeric: tabular-nums; }

  @media (max-width: 560px) {
    .deck { gap: 40px; padding: 12px; }
    .disc { width: 140px; }
    .arm { left: 128px; height: 132px; }
    h3 { font-size: 21px; }
    .grid { grid-template-columns: 38px repeat(16, minmax(0, 1fr)); gap: 2px; padding: 12px 12px 0; }
    .grid button { height: 32px; }
    .bottom { flex-wrap: wrap; padding: 12px 16px 16px; }
    .buy { flex-basis: 100%; }
  }
</style>
