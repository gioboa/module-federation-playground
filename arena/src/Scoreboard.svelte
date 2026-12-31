<script lang="ts">
  import { isGoldenPoint, outcomeOf, pointNames } from "@vetro/court";
  import { now } from "./now.svelte.ts";

  let { names, onpick }: { names: string[]; onpick: (place: number) => void } = $props();
  const score = $derived(now.moment.score);
  const points = $derived(score ? pointNames(score) : ["0", "0"]);
  const serving = $derived(now.moment.rally?.serving);
  const golden = $derived(score && !now.moment.over && isGoldenPoint(score));
  const call = $derived.by(() => {
    const { rally, decided } = now.moment;
    if (rally && decided) return outcomeOf(rally);
    if (golden) return "Golden point";
    return rally?.fault ? "Second serve" : "";
  });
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
<p class="call" aria-live="polite">{call}</p>

<style>
  table {
    border-collapse: collapse;
    font-variant-numeric: tabular-nums;
  }
  th,
  td {
    padding: 0;
    height: 30px;
    font-weight: 600;
    text-align: left;
    white-space: nowrap;
  }
  td {
    min-width: 26px;
    text-align: right;
  }
  .lost {
    font-weight: 400;
  }
  .points {
    min-width: 40px;
    color: var(--ball);
  }
  tbody th {
    padding-right: 14px;
  }
  button {
    padding: 4px 2px;
    margin-right: 6px;
  }
  .pair {
    display: inline-block;
    width: 9px;
    height: 9px;
    margin-right: 9px;
    border-radius: 50%;
    background: #fff;
  }
  .dark {
    background: var(--ink);
    box-shadow: 0 0 0 1.5px rgb(255 255 255 / 0.75);
  }
  .serve {
    display: inline-block;
    width: 7px;
    height: 7px;
    margin: 0 8px 1px -2px;
    border-radius: 50%;
    background: var(--ball);
  }
  .call {
    height: 20px;
    margin: 4px 0 0;
    color: var(--ball);
    font-weight: 600;
  }
  /* On a phone the cameras are under the score, and there is room below them. */
  @media (max-width: 700px) {
    .call {
      position: fixed;
      top: 144px;
      left: 16px;
      margin: 0;
    }
  }
</style>
