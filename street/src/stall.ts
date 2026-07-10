import { type Stall, loadStall } from "./directory.ts";
import { $, el } from "./dom.ts";

/**
 * Puts up a stall with its shutter down. The code behind it is downloaded
 * when somebody walks close enough to see it.
 */
export function putUp({ name, sign }: Stall, onPackUp?: () => void) {
  const goods = el("div", { className: "goods" });
  const status = el("p", {}, "Opening…");
  const knock = el("button", { type: "button", hidden: true, onclick: () => void open() }, "Knock again");
  const shutter = el("div", { className: "shutter" }, status, knock);
  status.role = "status";
  const trade = el("div", { className: "trade" }, el("p", {}, sign.trade));
  const element = el(
    "section",
    { className: "stall", id: `stall-${name}` },
    el("div", { className: "awning" }, el("h2", { id: `sign-${name}` }, sign.title)),
    el("div", { className: "counter" }, goods, shutter),
    trade,
  );
  element.setAttribute("aria-labelledby", `sign-${name}`);
  element.style.setProperty("--awning", sign.color);
  element.style.setProperty("--ink", sign.ink);

  const cleanups: (() => void)[] = [];
  let gone = false;
  const keep = (cleanup: () => void) => (gone ? cleanup() : cleanups.push(cleanup));

  async function open() {
    knock.hidden = true;
    status.textContent = "Opening…";
    try {
      const { mount } = await loadStall(name);
      if (gone) return;
      keep(mount(goods));
      element.dataset.open = "";
      shutter.inert = true;
      status.textContent = "";
    } catch (error) {
      console.error(error);
      status.textContent = "Nobody is answering.";
      knock.hidden = false;
      return;
    }
    if (sign.overhead) await decorate(sign.overhead);
  }

  /** Decorations are a bonus: without them the stall is still open. */
  async function decorate(expose: string) {
    try {
      const { mount } = await loadStall(name, expose);
      const place = el("div");
      $("overhead").append(place);
      keep(mount(place));
      keep(() => place.remove());
    } catch (error) {
      console.error(error);
    }
  }

  const passerby = new IntersectionObserver(
    (entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      passerby.disconnect();
      void open();
    },
    { root: $("street"), rootMargin: "0px 25%" },
  );
  passerby.observe(element);
  keep(() => passerby.disconnect());

  if (onPackUp) {
    const packUp = () => {
      gone = true;
      for (const cleanup of cleanups) cleanup();
      element.remove();
      onPackUp();
    };
    trade.append(el("button", { type: "button", onclick: packUp }, `Send ${sign.title} home`));
  }
  return element;
}

/** A stall whose manifest did not answer: no name, no colours, just a shutter. */
export function deserted(address: string, retry: () => Promise<void>) {
  const host = new URL(address, location.href).host;
  const status = el("p", {}, "Nobody has shown up yet.");
  status.role = "status";
  const knock = el("button", { type: "button" }, "Knock again");
  const element = el(
    "section",
    { className: "stall deserted", ariaLabel: `Closed stall at ${host}` },
    el("div", { className: "awning" }, el("h2", {}, "Closed")),
    el("div", { className: "counter" }, el("div", { className: "shutter" }, status, knock)),
    el("div", { className: "trade" }, host),
  );
  knock.onclick = async () => {
    knock.disabled = true;
    status.textContent = "Knocking…";
    await retry().catch(() => {
      status.textContent = "Still nobody.";
      knock.disabled = false;
    });
  };
  return element;
}
