import type { Mount } from "@bancarelle/market";
import { mount as start, unmount } from "svelte";
import Solco from "./Solco.svelte";

export const mount: Mount = (target) => {
  const stall = start(Solco, { target });
  return () => void unmount(stall);
};
