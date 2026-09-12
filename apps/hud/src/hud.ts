import type { Mount } from "@colossi/arena";
import { mount as start, unmount } from "svelte";
import Hud from "./Hud.svelte";

export const mount: Mount = (target) => {
  const hud = start(Hud, { target });
  return () => void unmount(hud);
};
