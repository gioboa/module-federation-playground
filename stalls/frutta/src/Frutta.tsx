import { basket, clock, euro, formatTime, picture } from "@bancarelle/market";
import { createSignal, For, onCleanup, Show } from "solid-js";
import { freshPrice } from "offers/prices";
import { type Fruit, FRUIT, kilos, MOST } from "./fruit.ts";
import "./frutta.css";

export function Frutta() {
  const [minute, setMinute] = createSignal(clock.now());
  onCleanup(clock.subscribe(() => setMinute(clock.now())));

  const [fruit, setFruit] = createSignal<Fruit>(FRUIT[0]);
  const [pieces, setPieces] = createSignal(0);

  const grams = () => pieces() * fruit().grams;
  const kilo = (of: Fruit) => freshPrice(of.kilo, minute());
  const price = () => Math.round((grams() * kilo(fruit())) / 1000);
  const off = () => Math.round(100 - (freshPrice(1000, minute()) / 1000) * 100);

  /** One kind at a time: another fruit starts from an empty scale. */
  function put(one: Fruit) {
    if (one !== fruit()) {
      setFruit(one);
      setPieces(1);
    } else if (grams() + one.grams <= MOST) {
      setPieces(pieces() + 1);
    }
  }

  function bag() {
    const { name, svg } = fruit();
    basket.add({
      // The price is part of the deal: the same pears later on are another bag.
      id: `frutta:${name}:${grams()}:${price()}`,
      stall: "Frutta",
      title: name,
      detail: `${kilos(grams())} at ${euro(kilo(fruit()))} a kilo`,
      price: price(),
      picture: picture(`<svg viewBox="0 0 48 48">${svg}</svg>`),
    });
    setPieces(0);
  }

  return (
    <div class="frutta">
      <div class="frutta-scale">
        <div class="frutta-pan" aria-hidden="true">
          <For each={Array.from({ length: Math.min(pieces(), 14) })}>
            {(_, i) => <svg viewBox="0 0 48 48" innerHTML={fruit().svg} style={{ "--turn": `${(i() * 47) % 60 - 30}deg` }} />}
          </For>
        </div>
        <svg class="frutta-dial" viewBox="0 0 160 110" aria-hidden="true">
          <path d="M22 0h116l14 110H8z" fill="#1d4a1f" />
          <circle cx="80" cy="54" r="46" fill="#fff" />
          <For each={Array.from({ length: 13 })}>
            {(_, i) => (
              <path d={i() % 4 ? "M80 14v5" : "M80 12v10"} stroke="#1d4a1f" stroke-width="2" transform={`rotate(${i() * 20 - 120} 80 54)`} />
            )}
          </For>
          <g class="frutta-needle" style={{ transform: `rotate(${(grams() / MOST) * 240 - 120}deg)` }}>
            <path d="M78 60V18h4v42z" fill="#e0392b" />
          </g>
          <circle cx="80" cy="54" r="5" fill="#1d4a1f" />
        </svg>
        <div class="frutta-reading">
          <p class="frutta-weight" role="status">{kilos(grams())}</p>
          <p>{pieces() ? fruit().name : "The scale is empty"}</p>
          <button type="button" class="frutta-less" disabled={!pieces()} onClick={() => setPieces(pieces() - 1)}>
            Take one off
          </button>
          <button type="button" class="frutta-buy" disabled={!pieces()} onClick={bag}>
            Bag it <b>{euro(price())}</b>
          </button>
        </div>
      </div>

      <p class="frutta-board">
        <Show when={off() > 0} fallback="Full price until noon">
          <b>{off()}% off</b> at {formatTime(minute())}
        </Show>
      </p>

      <div class="frutta-crates" role="group" aria-label="Crates">
        <For each={FRUIT}>
          {(one) => (
            <button type="button" onClick={() => put(one)} aria-label={`Put one on the scale: ${one.name}, ${euro(kilo(one))} a kilo`}>
              <span class="frutta-pile" aria-hidden="true">
                <For each={[0, 1, 2, 3, 4]}>{() => <svg viewBox="0 0 48 48" innerHTML={one.svg} />}</For>
              </span>
              <span class="frutta-tag">
                {one.name} <b>{euro(kilo(one))}</b>
              </span>
            </button>
          )}
        </For>
      </div>
    </div>
  );
}
