<script lang="ts">
  import Sheet from "./Sheet.svelte";

  let { onclose, onreplay }: { onclose: () => void; onreplay: (time: number) => void } = $props();
  let host: HTMLElement;
  let state = $state<"loading" | "shown" | "missing">("loading");

  $effect(() => {
    let leave: (() => void) | undefined;
    let gone = false;
    import("analyst/report").then(
      ({ mountReport }) => {
        if (gone) return;
        leave = mountReport(host, onreplay);
        state = "shown";
      },
      (error) => {
        console.error(error);
        state = "missing";
      },
    );
    return () => {
      gone = true;
      leave?.();
    };
  });
</script>

<Sheet title="Match report" {onclose}>
  {#if state === "missing"}<p role="alert">The report did not load. Close it and open it again.</p>{/if}
  <div bind:this={host}></div>
</Sheet>
