<svelte:options customElement={{ shadow: "open" }} />

<script>
  import { onDestroy } from "svelte";
  let { planet, distance, backup } = $props();
  const duration = $derived((distance * 1e6) / 299792.458);
  let elapsed = $state(0),
    running = $state(false),
    speed = $state(300);
  let frame, last;
  function stop() {
    running = false;
    cancelAnimationFrame(frame);
  }
  onDestroy(stop);
  function tick(now) {
    elapsed = Math.min(
      duration,
      elapsed + (Math.max(0, now - last) * speed) / 1000,
    );
    last = now;
    if (elapsed >= duration) stop();
    else frame = requestAnimationFrame(tick);
  }
  function toggle() {
    if (running) return stop();
    if (elapsed === duration) elapsed = 0;
    running = true;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  }
  function time(seconds) {
    return new Date(Math.round(seconds) * 1000).toISOString().slice(11, 19);
  }
</script>

<div class="readout">
  <div class="eyebrow">
    {backup ? "Backup relay" : "Direct link"} · Sun → {planet}
  </div>
  <h1>{time(duration)}</h1>
  <p>One-way light time at {distance.toLocaleString("en-US")} million km</p>
</div>
<div class="space" class:live={running} class:received={elapsed === duration}>
  <div class="sun"></div>
  <div class="wire">
    <div class="trail" style:width={(elapsed / duration) * 100 + "%"}></div>
  </div>
  <div class="planet"><slot /></div>
</div>
<div class="panel">
  <div class="status">
    <span>
      {elapsed === duration
        ? "Received"
        : running
          ? "Transmitting"
          : elapsed
            ? "Paused"
            : "Ready"}
    </span>
    <output>{time(elapsed)}</output>
  </div>
  <input
    aria-label="Signal progress"
    type="range"
    min="0"
    max={duration}
    step="any"
    value={elapsed}
    oninput={(e) => {
      stop();
      elapsed = e.currentTarget.valueAsNumber;
    }}
  />
  <div class="actions">
    <select aria-label="Playback speed" bind:value={speed}>
      {#each [1, 60, 300, 1200, 6000] as x}<option value={x}>
          {x}×
        </option>{/each}
    </select>
    <button onclick={toggle}>
      {running
        ? "Pause"
        : elapsed === duration
          ? "Send again"
          : elapsed
            ? "Resume"
            : "Send pulse"}
    </button>
    <button
      class="reset"
      onclick={() => {
        stop();
        elapsed = 0;
      }}
    >
      Reset
    </button>
  </div>
</div>

<style>
  :host {
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    align-items: center;
    width: 100%;
    height: 100%;
    max-height: 850px;
    box-sizing: border-box;
    padding: clamp(16px, 4vh, 52px) 0;
    color: #fafafa;
    text-align: center;
  }
  .readout,
  .panel {
    position: relative;
    z-index: 1;
  }
  .eyebrow,
  .status {
    font:
      13px "Space Mono",
      monospace;
    text-transform: uppercase;
    letter-spacing: 1.6px;
    color: var(--gold);
  }
  h1 {
    font:
      clamp(46px, 6vw, 90px)/1.2 "Space Mono",
      monospace;
    letter-spacing: -0.06em;
    margin: 6px 0;
  }
  p {
    margin: 0;
    color: #b1bbcb;
    font-size: 14px;
  }
  .space {
    position: relative;
    width: min(78%, 1250px);
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex: 1;
  }
  .sun,
  .planet {
    position: absolute;
    display: grid;
    place-items: center;
    aspect-ratio: 1;
    width: min(16vw, 24vh);
  }
  .sun {
    left: 0;
    border-radius: 50%;
    background: radial-gradient(
      circle at 42% 42%,
      #fff6bb,
      #ffbe46 55%,
      #fd711c 70%
    );
    box-shadow:
      0 0 15px #ffa927,
      0 0 60px #ff8c1f99,
      0 0 150px #ff740c66;
  }
  .planet {
    right: 0;
  }
  .wire {
    position: absolute;
    left: min(16vw, 24vh);
    right: min(16vw, 24vh);
    height: 2px;
    background: repeating-linear-gradient(
      90deg,
      #ffffff60 0 5px,
      transparent 5px 10px
    );
  }
  .trail {
    height: 100%;
    background: #ffbf73;
    box-shadow: 0 0 15px orange;
    position: relative;
  }
  .trail:after {
    content: "";
    position: absolute;
    width: 14px;
    height: 14px;
    right: -7px;
    top: -6px;
    background: white;
    border-radius: 50%;
    box-shadow:
      0 0 7px white,
      0 0 25px orange;
  }
  .panel {
    width: min(85%, 540px);
  }
  .status,
  .actions {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
  }
  output {
    color: white;
  }
  input {
    width: 100%;
    margin: 16px 0 20px;
    accent-color: var(--gold);
    cursor: pointer;
  }
  button,
  select {
    font:
      500 14px "Inter Variable",
      sans-serif;
    color: white;
    background: #10141c;
    border: 1px solid #ffffff30;
    border-radius: 12px;
    padding: 12px 18px;
    cursor: pointer;
  }
  button:not(.reset) {
    flex: 1;
    background: var(--gold);
    color: #161310;
  }
  @media (max-width: 720px) {
    .space {
      width: 80%;
    }
    .sun,
    .planet {
      width: 20vw;
    }
    .wire {
      left: 20vw;
      right: 20vw;
    }
    button,
    select {
      padding: 12px 9px;
    }
    .actions {
      gap: 6px;
    }
    p {
      font-size: 12px;
    }
    .eyebrow {
      font-size: 11px;
    }
  }

  .sun::before,
  .sun::after,
  .planet::before,
  .trail::before {
    content: "";
    position: absolute;
    inset: -9%;
    border: 1px solid #ffbd6155;
    border-radius: 50%;
  }
  .sun::after {
    inset: -20%;
    border-style: dashed;
    opacity: 0.5;
    animation: rotate 45s linear infinite;
  }
  .sun::before {
    inset: 0;
    background: repeating-radial-gradient(
      ellipse at 30% 20%,
      #fff5b422,
      transparent 4%,
      #e37e1722 5%
    );
    filter: blur(2px);
    animation: rotate 14s linear infinite;
  }
  .planet::before {
    inset: 1%;
    border-style: dashed;
  }
  .live .sun {
    animation: flare 1.8s ease-in-out infinite alternate;
  }
  .trail::before {
    width: 24px;
    height: 24px;
    inset: -12px -13px auto auto;
    border-color: #ffc37f;
  }
  .live .trail::before,
  .received .planet::before {
    animation: pulse 1.1s ease-out infinite;
  }
  @keyframes rotate {
    to {
      transform: rotate(360deg);
    }
  }
  @keyframes flare {
    to {
      filter: brightness(1.3);
    }
  }
  @keyframes pulse {
    from {
      transform: scale(0.85);
      opacity: 1;
    }
    to {
      transform: scale(1.6);
      opacity: 0;
    }
  }
  .space *,
  .space *::after,
  .space *::before {
    animation-play-state: var(--motion, running) !important;
  }
</style>
