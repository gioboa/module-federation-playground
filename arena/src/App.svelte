<script lang="ts">
  import { CAMERAS, type Camera, type Slot, SURFACES, type Surface, tape, view } from "@vetro/court";
  import { onMount } from "svelte";
  import Bench from "./Bench.svelte";
  import { firstFour, type Member, readClub } from "./club.ts";
  import { now } from "./now.svelte.ts";
  import { goTo, isPlace, nameOf, type Place, PLACES } from "./places.ts";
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
  let here = $state<Place>();
  let going = $state<Place>();
  let lost = $state<Place>();
  /** How much of the video is recorded, from 0 to 1. */
  let filmed = $state<number>();
  let unfilmed = $state(false);
  let cut = () => {};
  let court = $state<HTMLElement>();
  let opener: HTMLElement | undefined;

  const names = $derived(now.moment.slots?.map(({ card }) => card.name) ?? []);
  const broken = $derived(now.moment.contact?.broken && now.moment.contact.slot.card.name);
  const lastPoint = () => tape.match?.rallies.findLast(({ winner }) => winner !== undefined);
  const played = $derived(Boolean(now.moment.rally?.id || now.moment.rally?.decided || (!now.tape.live && lastPoint())));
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

  async function travel(to: Place) {
    going = to;
    lost = undefined;
    try {
      if (await goTo(to)) here = to;
    } catch (error) {
      console.error(error);
      if (going === to) lost = to;
    } finally {
      if (going === to) going = undefined;
    }
  }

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
    const from = time ?? lastPoint()?.toss[0]?.start;
    if (from === undefined) return;
    tape.seek(from);
    tape.play();
  }

  /** Plays the last point again, records it, and saves the file. */
  async function download() {
    const rally = lastPoint();
    if (!rally || filmed !== undefined) return;
    filmed = 0;
    unfilmed = false;
    let cancelled = false;
    cut = () => (cancelled = true);
    try {
      const { film } = await import("stage/film");
      const stage = court?.querySelector<HTMLElement>(".remote");
      if (cancelled || !stage) return;
      const { done, cancel } = film(stage, rally, (share) => (filmed = share));
      cut = () => {
        cancelled = true;
        cancel();
      };
      const file = await done;
      if (file) {
        const url = URL.createObjectURL(file);
        Object.assign(document.createElement("a"), { href: url, download: file.name }).click();
        setTimeout(() => URL.revokeObjectURL(url), 60_000);
      }
      // Whoever went somewhere else on the tape stays there.
      if (file || cancelled) live();
    } catch (error) {
      console.error(error);
      unfilmed = true;
    } finally {
      filmed = undefined;
    }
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
    <div class="stage" bind:this={court}>
      <Remote
        name="The court"
        load={async () => {
          const { mountStage } = await import("stage/stage");
          // Only now, because the places need the Three.js of the stage.
          const wish = new URLSearchParams(location.search).get("place");
          void travel(here ?? (isPlace(wish) ? wish : "bay"));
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

  {#if ready}
    <div class="tools" inert={place !== undefined || report}>
      <div class="choice" role="group" aria-label="Camera">
        {#each Object.entries(CAMERAS) as [id, label] (id)}
          <button type="button" aria-pressed={now.view.camera === id} onclick={() => view.set({ camera: id as Camera })}>{label}</button>
        {/each}
      </div>
      <div class="choice places" role="group" aria-label="Place">
        {#each PLACES as { id, name } (id)}
          <button type="button" aria-pressed={here === id} aria-busy={going === id} onclick={() => travel(id)}>{name}</button>
        {/each}
      </div>
      <div class="swatches" role="group" aria-label="Turf">
        {#each Object.entries(SURFACES) as [id, color] (id)}
          <button
            type="button"
            aria-label={SURFACE_NAMES[id as Surface]}
            aria-pressed={now.view.surface === id}
            style:--color={color}
            onclick={() => view.set({ surface: id as Surface })}
          ></button>
        {/each}
      </div>
      <div class="choice">
        <button type="button" aria-pressed={now.view.tactics} onclick={() => view.set({ tactics: !view.tactics })}>Tactics</button>
        <button type="button" aria-pressed={Boolean(quiet)} onclick={toggleSound}>Sound</button>
        <button
          type="button"
          aria-expanded={report}
          onclick={(event) => {
            opener = event.currentTarget;
            place = undefined;
            report = !report;
          }}>Report</button
        >
      </div>
    </div>

    <footer>
      <div class="deck">
        <button type="button" class="play" aria-label={now.tape.playing ? "Pause" : "Play"} onclick={() => tape.play(!tape.playing)}>
          <svg viewBox="0 0 20 20" aria-hidden="true"><path d={now.tape.playing ? "M5 3h3.5v14H5zM11.5 3H15v14h-3.5z" : "M5.5 2.8 16.5 10 5.5 17.2z"} /></svg>
        </button>
        <div class="choice" role="group" aria-label="Speed">
          {#each SPEEDS as rate (rate)}
            <button type="button" aria-pressed={now.tape.rate === rate} onclick={() => tape.slow(rate)}>{rate}×</button>
          {/each}
        </div>
        <div class="again">
          {#if filmed !== undefined}
            <span class="filming" role="progressbar" aria-label="Recording the video" aria-valuenow={Math.round(filmed * 100)}>{Math.round(filmed * 100)}%</span>
            <button type="button" class="solid" aria-label="Cancel video" onclick={() => cut()}>Cancel</button>
          {:else}
            {#if now.tape.live}
              <button type="button" disabled={!played} onclick={() => replay()}>Replay last point</button>
            {:else}
              <button type="button" class="solid" onclick={live}>Back to live</button>
            {/if}
            <button type="button" class="save" disabled={!played} aria-label="Download a video of the last point" title="Download a video of the last point" onclick={download}>
              <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 3v9.5M5.8 8.6 10 12.8l4.2-4.2M3.5 16.5h13" /></svg><span>Video</span>
            </button>
          {/if}
        </div>
      </div>
      <div class="rally">
        <Remote
          name="The rally line"
          load={async () => {
            const { mountRally } = await import("analyst/rally");
            return mountRally;
          }}
        />
      </div>
    </footer>

    {#if lost}
      <div class="notice small" role="alert">
        <p>{nameOf(lost)} did not load.</p>
        <button type="button" onclick={() => lost && travel(lost)}>Try again</button>
      </div>
    {:else if unfilmed}
      <div class="notice small" role="alert">
        <p>The video could not be recorded in this browser.</p>
        <button type="button" onclick={() => (unfilmed = false)}>Close</button>
      </div>
    {:else if broken}
      <p class="notice small" role="status">The code of {broken} did not answer with a shot, so they played a safe lob.</p>
    {/if}

    {#if winner !== undefined}
      <div class="notice" role="status">
        <p class="big">{names[winner * 2]} and {names[winner * 2 + 1]} win</p>
        <button type="button" class="solid" onclick={() => now.moment.slots && tape.start([...now.moment.slots] as [Slot, Slot, Slot, Slot], Math.floor(Math.random() * 1e9))}>
          Play another match
        </button>
      </div>
    {/if}

    {#if place !== undefined}
      <Bench bind:members {place} slots={now.moment.slots ?? []} onclose={close} onchoose={substitute} />
    {/if}
    {#if report}
      <Report
        onclose={close}
        onreplay={(time) => {
          close();
          replay(time);
        }}
      />
    {/if}
  {/if}
</main>
