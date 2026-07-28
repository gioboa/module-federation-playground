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
