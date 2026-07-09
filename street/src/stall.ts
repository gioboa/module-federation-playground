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
