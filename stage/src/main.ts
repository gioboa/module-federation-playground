import "@fontsource/bowlby-one";
import "@fontsource-variable/lexend";
import "./style.css";
import type { UiModule } from "@colossi/arena";
import { play } from "./play.ts";
import { loadFrom, type Roster } from "./remotes.ts";

const canvas = document.querySelector<HTMLCanvasElement>("#stage")!;
const notice = document.querySelector<HTMLElement>("#notice")!;

/** A screen that does not load leaves the rest of the game alone. */
async function show(id: string, address: string, expose: string) {
  const { mount } = await loadFrom<UiModule>(address, expose);
  mount(document.getElementById(id)!);
}

async function open() {
  const roster: Roster = await fetch("/roster.json").then((response) => response.json());
  const screens = [show("title", roster.title, "title"), show("hud", roster.hud, "hud")];
  await play(canvas, roster);
  const missing = (await Promise.allSettled(screens)).filter((screen) => screen.status === "rejected");
  if (missing.length === 0) return;
  for (const { reason } of missing) console.error(reason);
  notice.textContent = "Some of the screens are missing. Reload the page to try again.";
}

open().catch((error) => {
  console.error(error);
  notice.textContent = /WebGL/.test(String(error)) ? "This game needs WebGL 2, and this browser cannot start it." : "The arena is closed. Reload the page to try again.";
});
