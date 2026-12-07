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
