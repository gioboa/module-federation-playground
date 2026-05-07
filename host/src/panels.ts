import type { Rack, Slot } from "./rack.ts";
import { OUTPUT } from "./patch.ts";

interface Panel {
  element: HTMLElement;
  status?: Slot["status"];
  unmount?: () => void;
}

/** Draws one front panel per slot. The middle belongs to the remote. */
export class Panels {
  #panels = new Map<string, Panel>();

  constructor(
    private rack: () => Rack,
    private container: HTMLElement,
  ) {}

  update(slot: Slot) {
    let panel = this.#panels.get(slot.id);
    if (this.rack().slots.get(slot.id) !== slot) {
      panel?.unmount?.();
      panel?.element.remove();
      this.#panels.delete(slot.id);
      return;
    }
    if (!panel) {
      panel = { element: this.#create(slot) };
      this.#panels.set(slot.id, panel);
      // The output stays last, so the signal reads left to right.
      const output = this.#panels.get(OUTPUT)!.element;
      if (slot.id === OUTPUT) this.container.append(panel.element);
      else output.before(panel.element);
    }
    if (panel.status === slot.status) return;
    panel.status = slot.status;
    panel.element.dataset.status = slot.status;
    const body = panel.element.querySelector<HTMLElement>(".body")!;
    const jacks = panel.element.querySelector<HTMLElement>(".jacks")!;

    if (slot.status === "ready") {
      // A fresh element, so a unit that attached a shadow root can remount.
      const face = document.createElement("div");
      body.replaceChildren(face);
      panel.unmount = slot.unit!.mount(face);
      jacks.replaceChildren(
        ...Object.entries(slot.unit!.inputs).map(([name, { signal }]) => jack(slot, name, signal, "in")),
        ...Object.entries(slot.unit!.outputs).map(([name, { signal }]) => jack(slot, name, signal, "out")),
      );
      const origin = panel.element.querySelector(".origin");
      if (origin && slot.entry) {
        origin.textContent = `${slot.entry.stack}, ${new URL(slot.entry.entry).host}, ${Math.round(slot.loadTime!)} ms`;
      }
    } else if (slot.status === "failed") {
      const message = document.createElement("p");
      message.textContent = `${slot.title} could not be loaded from ${new URL(slot.entry!.entry).host}. Its settings and cables are kept.`;
      const retry = document.createElement("button");
      retry.type = "button";
      retry.textContent = "Try again";
      retry.onclick = () => this.rack().retry(slot);
      const notice = document.createElement("div");
      notice.className = "notice";
      notice.append(message, retry);
      body.replaceChildren(notice);
    } else {
      const notice = document.createElement("div");
      notice.className = "notice";
      notice.textContent = "Loading";
      body.replaceChildren(notice);
    }
  }

  #create(slot: Slot) {
    const element = document.createElement("article");
    element.className = "unit";
    element.dataset.unit = slot.id;
    element.dataset.size = slot.entry?.size ?? "small";
    element.setAttribute("aria-label", slot.title);
    element.style.setProperty("--panel", slot.entry?.color ?? "#d8d2c4");
    element.style.setProperty("--ink", slot.entry?.ink ?? "#1c1b1a");
    element.innerHTML = `<div class="head"><h2></h2></div><div class="body"></div><div class="jacks"></div><p class="origin"></p>`;
    element.querySelector("h2")!.textContent = slot.title;
    element.querySelector(".origin")!.textContent = slot.entry?.stack ?? "Part of the host";
    if (slot.entry) {
      const remove = document.createElement("button");
      remove.type = "button";
      remove.ariaLabel = `Remove ${slot.title}`;
      remove.innerHTML = `<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2 2l8 8M10 2l-8 8"/></svg>`;
      remove.onclick = () => this.rack().remove(slot.id);
      element.querySelector(".head")!.append(remove);
    }
    return element;
  }
}

function jack(slot: Slot, name: string, signal: string, direction: "in" | "out") {
  const button = document.createElement("button");
  button.type = "button";
  button.dataset.jack = `${slot.id}.${name}`;
  button.dataset.direction = direction;
  button.dataset.signal = signal;
  button.ariaLabel = `${slot.title} ${name}, ${signal} ${direction}put`;
  button.innerHTML = "<i></i><span></span>";
  button.querySelector("span")!.textContent = name;
  return button;
}
