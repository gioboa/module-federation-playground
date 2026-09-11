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
