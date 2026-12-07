<script lang="ts">
  import { isGoldenPoint, pointNames } from "@vetro/court";
  import { now } from "./now.svelte.ts";

  let { names, onpick }: { names: string[]; onpick: (place: number) => void } = $props();
  const score = $derived(now.moment.score);
  const points = $derived(score ? pointNames(score) : ["0", "0"]);
  const serving = $derived(now.moment.rally?.serving);
  const golden = $derived(score && !now.moment.over && isGoldenPoint(score));
  const fault = $derived(now.moment.rally?.fault);
</script>

<table aria-label="Score">
  <thead class="hidden">
    <tr>
      <th scope="col">Pair</th>
      {#each score?.sets ?? [] as _, i (i)}<th scope="col">Set {i + 1}</th>{/each}
      <th scope="col">Games</th><th scope="col">Points</th>
    </tr>
  </thead>
  <tbody>
    {#each [0, 1] as const as team (team)}
      <tr>
        <th scope="row">
          <i class={["pair", { dark: team === 1 }]}></i>
          {#each [team * 2, team * 2 + 1] as place (place)}
            <button type="button" aria-label="Replace {names[place]}" onclick={() => onpick(place)}>{names[place]}</button>
            {#if serving === place}<i class="serve" title="Serving"></i>{/if}
          {/each}
        </th>
        {#each score?.sets ?? [] as set, i (i)}<td class={{ lost: set[team] < set[1 - team]! }}>{set[team]}</td>{/each}
        {#if !now.moment.over}
          <td>{score?.games[team] ?? 0}</td>
          <td class="points">{points[team]}</td>
        {/if}
      </tr>
    {/each}
  </tbody>
</table>
<p class="call" aria-live="polite">{golden ? "Golden point" : fault ? "Second serve" : ""}</p>
