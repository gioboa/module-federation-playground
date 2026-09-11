<script lang="ts">
  const { title, epithet }: { title: string; epithet: string } = $props();
</script>

<div class="intro" style:--letters={title.length}>
  <h2 aria-label={title}>
    {#each title as letter, i}
      <span aria-hidden="true" style:--i={i} style:--lean="{((i * 37) % 17) - 8}deg">{letter}</span>
    {/each}
  </h2>
  <p>{epithet}</p>
</div>

<style>
  .intro { position: absolute; inset: 0; display: grid; place-content: center; justify-items: center; gap: 8px; overflow: hidden; }
  h2 {
    display: flex;
    margin: 0;
    font: 400 min(calc(104vw / var(--letters)), 210px) / 1 var(--display);
    color: #fff;
    text-shadow: var(--outline);
  }
  /* Each letter falls like a block, waits, and is blown away. */
  span {
    animation: land .5s calc(var(--i) * 55ms) cubic-bezier(.2, 1.5, .4, 1) backwards, leave .4s calc(1.55s + var(--i) * 25ms) ease-in forwards;
  }
  @keyframes land { from { transform: translateY(-110vh) rotate(calc(var(--lean) * 6)) scale(1.6); } }
  @keyframes leave { to { transform: translateY(70vh) rotate(calc(var(--lean) * 9)) scale(.6); } }
  p {
    margin: 0;
    padding: 8px 20px;
    border-radius: 8px;
    background: color-mix(in srgb, var(--ink) 98%, transparent);
    color: #fff;
    font-size: clamp(16px, 2.4vw, 24px);
    font-weight: 600;
    animation: unroll .35s .65s ease-out backwards, vanish .2s 1.7s forwards;
  }
  @keyframes unroll { from { transform: scaleX(0); } }
  @keyframes vanish { to { opacity: 0; } }

  @media (prefers-reduced-motion: reduce) {
    span, p { animation: none; }
  }
</style>
