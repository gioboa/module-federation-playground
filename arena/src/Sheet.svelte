<script lang="ts">
  import type { Snippet } from "svelte";
  import { fly } from "svelte/transition";

  let { title, onclose, children }: { title: string; onclose: () => void; children: Snippet } = $props();
  let heading: HTMLElement;
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  $effect(() => heading.focus({ preventScroll: true }));
</script>

<aside aria-label={title} transition:fly={{ x: calm ? 0 : 60, duration: calm ? 0 : 320 }}>
  <div class="top">
    <h2 bind:this={heading} tabindex="-1">{title}</h2>
    <button type="button" onclick={onclose}>Close</button>
  </div>
  {@render children()}
</aside>

<style>
  aside {
    position: absolute;
    z-index: 3;
    top: 0;
    right: 0;
    bottom: 0;
    width: min(460px, 100%);
    padding: 24px 28px 32px;
    overflow: auto;
    overscroll-behavior: contain;
    background: color-mix(in srgb, var(--turf) 88%, #060d2a);
  }
  .top {
    display: flex;
    gap: 16px;
    align-items: baseline;
    justify-content: space-between;
    margin-bottom: 22px;
  }
  h2 {
    margin: 0;
    font-size: 24px;
    font-stretch: 112%;
    font-weight: 700;
    line-height: 1.15;
    text-wrap: balance;
    outline: 0;
  }
</style>
