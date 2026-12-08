<script lang="ts">
  import type { Skills, Slot } from "@vetro/court";
  import { callPlayer, findPlayer, type Member } from "./club.ts";
  import Sheet from "./Sheet.svelte";

  type Props = {
    members: Member[];
    place: number;
    slots: readonly Slot[];
    onclose: () => void;
    onchoose: (slot: Slot) => void;
  };
  let { members = $bindable(), place, slots, onclose, onchoose }: Props = $props();

  const playing = (id: string) => slots.some((slot) => slot.id === id);
  /** Those who can come first. */
  const order = $derived(members.toSorted((a, b) => Number(playing(a.id)) - Number(playing(b.id))));

  const SKILLS: [keyof Skills, string][] = [["speed", "Speed"], ["power", "Power"], ["touch", "Touch"]];
  let calling = $state<string>();
  let missing = $state<string>();
  let address = $state("");
  let inviting = $state(false);
  let problem = $state("");

  async function choose(member: Member) {
    calling = member.id;
    missing = undefined;
    const wanted = place;
    try {
      const slot = await callPlayer(member);
      // The sheet may have been closed, or opened for somebody else.
      if (calling === member.id && wanted === place) onchoose(slot);
    } catch (error) {
      console.error(error);
      missing = member.id;
    } finally {
      calling = undefined;
    }
  }

  async function invite(event: SubmitEvent) {
    event.preventDefault();
    inviting = true;
    problem = "";
    try {
      const member = await findPlayer(address.trim());
      if (!members.some(({ id }) => id === member.id)) members = [...members, member];
      address = "";
    } catch (error) {
      problem = error instanceof TypeError ? "Nobody answers at that address" : (error as Error).message;
    } finally {
      inviting = false;
    }
  }
</script>

<Sheet title="Who plays for {slots[place]?.card.name}?" {onclose}>
  <ul>
    {#each order as { id, card } (id)}
      <li>
        <div class="row">
          <h3>{card.name}</h3>
          {#if playing(id)}
            <span>On court</span>
          {:else}
            <button type="button" class="solid" disabled={calling !== undefined} aria-label="Send {card.name} on" onclick={() => choose({ id, card })}>
              {calling === id ? "Coming…" : "Send on"}
            </button>
          {/if}
        </div>
        <p>{card.style}</p>
        <dl>
          {#each SKILLS as [skill, label] (skill)}
            <div>
              <dt>{label}</dt>
              <dd aria-label="{Math.round(card.skills[skill] * 100)} of 100"><i style:width="{card.skills[skill] * 100}%"></i></dd>
            </div>
          {/each}
        </dl>
        <p class="built">{card.hand === "left" ? "Left-handed" : "Right-handed"}, built with {card.built || "something unknown"}</p>
        {#if missing === id}<p role="alert" class="problem">{card.name} did not come. Check that the app is running, then try again.</p>{/if}
      </li>
    {/each}
  </ul>

  <form onsubmit={invite}>
    <h3><label for="address">Invite somebody by address</label></h3>
    <p>The address of the mf-manifest.json of a player. Their code runs with full access to this page, so invite only people you trust.</p>
    <div class="row">
      <input id="address" type="url" required placeholder="https://" bind:value={address} aria-describedby={problem ? "problem" : undefined} />
      <button type="submit" disabled={inviting}>Invite</button>
    </div>
    {#if problem}<p id="problem" role="alert" class="problem">{problem}</p>{/if}
  </form>
</Sheet>
