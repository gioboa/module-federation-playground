<script lang="ts">
  type Mount = (host: HTMLElement) => () => void;
  /** Shows a part of the page that comes from another app, and offers to try again when it does not come. */
  let { name, load }: { name: string; load: () => Promise<Mount> } = $props();
  let host: HTMLElement;
  let failed = $state(false);
  let attempt = $state(0);

  $effect(() => {
    void attempt;
    let leave: (() => void) | undefined;
    let gone = false;
    failed = false;
    load().then(
      (mount) => {
        if (!gone) leave = mount(host);
      },
      (error) => {
        console.error(error);
        failed = true;
      },
    );
    return () => {
      gone = true;
      leave?.();
    };
  });
</script>

<div class="remote" bind:this={host}></div>
{#if failed}
  <p class="missing" role="alert">
    {name} did not load.
    <button type="button" onclick={() => attempt++}>Try again</button>
  </p>
{/if}

<style>
  .remote {
    position: absolute;
    inset: 0;
  }
  .missing {
    position: absolute;
    inset: 0;
    display: flex;
    gap: 14px;
    align-items: center;
    justify-content: center;
    margin: 0;
  }
</style>
