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
