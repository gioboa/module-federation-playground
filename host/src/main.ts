import "@fontsource/barlow-condensed/500.css";
import "@fontsource/barlow-condensed/600.css";
import "@fontsource/barlow-condensed/700.css";
import "./style.css";
import { transport, type VoltKnob } from "@voltage/core";
import { Cables } from "./cables.ts";
import { readCatalog, type CatalogEntry } from "./catalog.ts";
import { Panels } from "./panels.ts";
import { decode, encode, OUTPUT, PATCHES, type Patch } from "./patch.ts";
import { Rack } from "./rack.ts";

const $ = <T extends Element = HTMLElement>(selector: string) => document.querySelector<T>(selector)!;
const status = $("#status");
let clearStatus: ReturnType<typeof setTimeout>;

function say(message: string) {
  status.textContent = message;
  clearTimeout(clearStatus);
  clearStatus = setTimeout(() => (status.textContent = ""), 5000);
}

function start(catalog: CatalogEntry[]) {
  const panels = new Panels(() => rack, $("#units"));
  let saving: ReturnType<typeof setTimeout>;
  // Rack announces its output unit while it is being constructed.
  const early: Parameters<Panels["update"]>[0][] = [];
  let rack = undefined as unknown as Rack;
  rack = new Rack(catalog, (_change, slot) => {
    if (slot) {
      if (rack) panels.update(slot);
      else early.push(slot);
    }
    clearTimeout(saving);
    saving = setTimeout(save, 400);
  });
  early.forEach((slot) => panels.update(slot));
  new Cables(() => rack, $("#rack"), $<SVGSVGElement>("#cables"), say);

  function current(): Patch {
    const units = [...rack.slots.values()]
      .filter((slot) => slot.id !== OUTPUT)
      .map(({ id, entry, unit, state }) => ({ id, type: entry!.name, state: unit?.getState() ?? state }));
    return { bpm: transport.bpm, swing: transport.swing, units, cables: rack.cables };
  }
  // Keeps the address bar shareable, and the rack intact after a reload.
  function save() {
    history.replaceState(null, "", `#${encode(current())}`);
  }

  const bpm = $<VoltKnob>("#bpm");
  const swing = $<VoltKnob>("#swing");
  bpm.addEventListener("turn", () => (transport.set({ bpm: bpm.value }), save()));
  swing.addEventListener("turn", () => (transport.set({ swing: swing.value }), save()));

  function open(patch: Patch) {
    rack.clear();
    transport.set({ bpm: patch.bpm, swing: patch.swing });
    bpm.value = patch.bpm;
    swing.value = patch.swing;
    for (const unit of patch.units) rack.add(unit.type, unit);
    for (const { from, to } of patch.cables) rack.connect(from, to);
  }

  const play = $<HTMLButtonElement>("#play");
  play.onclick = () => (transport.playing ? transport.stop() : void transport.start(rack.ctx));
  transport.onChange(() => {
    play.textContent = transport.playing ? "Stop" : "Play";
    play.ariaPressed = String(transport.playing);
  });
  window.addEventListener("keydown", (event) => {
    // Space on a control belongs to that control.
    if (event.code !== "Space" || event.target !== document.body) return;
    event.preventDefault();
    play.click();
  });

  $("#share").onclick = async () => {
    save();
    try {
      await navigator.clipboard.writeText(location.href);
      say("Link copied. It holds the whole patch.");
    } catch {
      say("The browser blocked the clipboard. Copy the address bar instead.");
    }
  };

  $("#patches").append(
    ...Object.entries(PATCHES).map(([name, patch]) => {
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = name;
      button.onclick = () => open(patch);
      return button;
    }),
  );

  $("#catalog").append(
    ...catalog.map((entry) => {
      const button = document.createElement("button");
      button.type = "button";
      button.style.setProperty("--panel", entry.color);
      button.style.setProperty("--ink", entry.ink);
      button.innerHTML = "<strong></strong><span></span>";
      button.querySelector("strong")!.textContent = entry.title;
      button.querySelector("span")!.textContent = entry.blurb;
      button.onclick = () => {
        const slot = rack.add(entry.name);
        document
          .querySelector(`[data-unit="${slot.id}"]`)
          ?.scrollIntoView({ block: "center", behavior: "smooth" });
        say(`Added ${slot.title}`);
      };
      return button;
    }),
  );

  const types = new Set(catalog.map(({ name }) => name));
  const shared = () => decode(location.hash.slice(1), types);
  open(shared() ?? PATCHES["Night shift"]);
  window.addEventListener("hashchange", () => {
    const patch = shared();
    if (patch) open(patch);
  });
}

readCatalog().then(start, (error) => {
  console.error(error);
  $("#units").textContent = "The list of units could not be read. Reload the page to try again.";
});
