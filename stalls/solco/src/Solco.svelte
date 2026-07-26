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
