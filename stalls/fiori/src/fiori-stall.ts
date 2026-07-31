import { basket, euro, picture } from "@bancarelle/market";
import { css, html, LitElement, svg } from "lit";
import { unsafeSVG } from "lit/directives/unsafe-svg.js";
import { type Bunch, describe, drawing, FLOWERS, MOST, price } from "./flowers.ts";

export class FioriStall extends LitElement {
  static override properties = { bunch: { state: true } };
  declare bunch: Bunch;

  constructor() {
    super();
    this.bunch = [0, 1, 2, 1, 4];
  }

  private buy() {
    const contents = describe(this.bunch);
    basket.add({
      id: `fiori:${this.bunch.join("")}`,
      stall: "Fiori",
      title: "Bouquet",
      detail: contents,
      price: price(this.bunch),
      picture: picture(`<svg viewBox="0 0 300 300">${drawing(this.bunch)}</svg>`),
    });
  }
