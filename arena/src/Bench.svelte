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
