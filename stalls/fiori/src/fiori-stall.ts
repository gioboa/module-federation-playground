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

  protected override render() {
    const empty = this.bunch.length === 0;
    return html`
      <div class="bouquet">
        <svg viewBox="0 0 300 300" role="img" aria-label=${describe(this.bunch) || "Empty bouquet"}>
          ${unsafeSVG(drawing(this.bunch))}
        </svg>
        <button class="undo" type="button" ?disabled=${empty} @click=${() => (this.bunch = this.bunch.slice(0, -1))}>
          Take the last one out
        </button>
      </div>
      <div class="buckets" role="group" aria-label="Flowers">
        ${FLOWERS.map(
          (flower, i) => html`
            <button type="button" ?disabled=${this.bunch.length >= MOST} @click=${() => (this.bunch = [...this.bunch, i])}>
              <svg viewBox="-36 -36 72 72" aria-hidden="true">${svg`${unsafeSVG(flower.head)}`}</svg>
              ${flower.name}<b>${euro(flower.price)}</b>
            </button>
          `,
        )}
      </div>
      <button class="buy" type="button" ?disabled=${empty} @click=${this.buy}>
        Wrap it <b>${euro(empty ? 0 : price(this.bunch))}</b>
      </button>
    `;
  }
