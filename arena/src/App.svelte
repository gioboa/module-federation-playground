<script lang="ts">
  import { CAMERAS, type Camera, type Slot, SURFACES, type Surface, tape, view } from "@vetro/court";
  import { onMount } from "svelte";
  import Bench from "./Bench.svelte";
  import { firstFour, type Member, readClub } from "./club.ts";
  import { now } from "./now.svelte.ts";
  import Remote from "./Remote.svelte";
  import Report from "./Report.svelte";
  import Scoreboard from "./Scoreboard.svelte";

  const SPEEDS = [1, 0.5, 0.2] as const;
  const SURFACE_NAMES: Record<Surface, string> = { blue: "Blue turf", clay: "Terracotta turf", green: "Green turf" };

  let members = $state.raw<Member[]>([]);
  let ready = $state(false);
  let failed = $state(false);
  let place = $state<number>();
  let report = $state(false);
  let quiet = $state<() => void>();
  let opener: HTMLElement | undefined;

  const names = $derived(now.moment.slots?.map(({ card }) => card.name) ?? []);
  const broken = $derived(now.moment.contact?.broken && now.moment.contact.slot.card.name);
  const winner = $derived(now.moment.over ? now.moment.score?.winner : undefined);

  async function open() {
    failed = false;
    try {
      const [club] = await Promise.all([readClub(), document.fonts.load('800 16px "Archivo Variable"')]);
      members = club;
      const seed = Number(new URLSearchParams(location.search).get("match")) || Math.floor(Math.random() * 1e9);
      tape.start(await firstFour(club), seed);
      ready = true;
    } catch (error) {
      console.error(error);
      failed = true;
    }
  }

  onMount(() => {
    void open();
    const leave = now.follow();
    let last = performance.now();
    let frame = requestAnimationFrame(function step(at) {
      // After a while in another tab, the match goes on from where it was.
      tape.advance(Math.min(0.1, (at - last) / 1000));
      last = at;
      frame = requestAnimationFrame(step);
    });
    return () => {
      cancelAnimationFrame(frame);
      leave();
    };
  });

  $effect(() => {
    document.documentElement.style.setProperty("--turf", SURFACES[now.view.surface]);
  });

  function pick(next: number) {
    opener = document.activeElement as HTMLElement;
    report = false;
    place = next;
  }

  function close() {
    place = undefined;
    report = false;
    opener?.focus();
  }

  function substitute(slot: Slot) {
    if (place === undefined) return;
    // A newcomer plays from now on, not in the past.
    live();
    tape.match?.substitute(place, slot);
    close();
  }

  function live() {
    tape.seek(tape.live);
    tape.play();
  }

  function replay(time?: number) {
    const last = tape.match?.rallies.findLast(({ winner }) => winner !== undefined);
    const from = time ?? last?.toss[0]?.start;
    if (from === undefined) return;
    tape.seek(from);
    tape.play();
  }

  async function toggleSound() {
    if (quiet) {
      quiet();
      quiet = undefined;
      return;
    }
    const { listen } = await import("stage/sound");
    quiet = listen();
  }

  function onkeydown(event: KeyboardEvent) {
    if (event.key === "Escape" && (place !== undefined || report)) return close();
    const busy = (event.target as HTMLElement).closest("input, select, button, textarea, a");
    if (event.key === " " && !busy) {
      event.preventDefault();
      tape.play(!tape.playing);
    }
  }
</script>

<svelte:window {onkeydown} />

<main class={{ open: place !== undefined || report }}>
  {#if ready}
    <div class="stage">
      <Remote
        name="The court"
        load={async () => {
          const { mountStage } = await import("stage/stage");
          return (host) => mountStage(host, { onPick: pick });
        }}
      />
    </div>
  {/if}

  <header>
    <h1>Vetro</h1>
    {#if ready}<Scoreboard {names} onpick={pick} />{/if}
  </header>

  {#if failed}
    <div class="notice" role="alert">
      <p>The club is closed: its list of players did not arrive.</p>
      <button type="button" class="solid" onclick={open}>Try again</button>
    </div>
  {/if}
