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

  static override styles = css`
    :host { display: flex; flex-direction: column; gap: 14px; height: 100%; padding-bottom: 24px; }
    * { box-sizing: border-box; }
    button { font: inherit; color: inherit; cursor: pointer; }
    button:disabled { cursor: default; opacity: .5; }
    :focus-visible { outline: 3px solid #1b4fd8; outline-offset: 2px; }
    .bouquet { position: relative; flex: 1; min-height: 0; display: grid; place-items: center; background: #cfe6d3; }
    .bouquet > svg { width: 100%; height: 100%; position: absolute; }
    .undo { position: absolute; right: 16px; bottom: 8px; min-height: 40px; border: 0; background: none; text-decoration: underline; text-underline-offset: 3px; }
    .buckets { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 8px; padding: 0 24px; }
    .buckets button { display: grid; justify-items: center; padding: 8px 2px 10px; border: 0; border-radius: 6px; background: #f3dbe6; font-size: 14px; font-weight: 600; }
    .buckets button:hover:enabled { background: #ecc3d6; }
    .buckets svg { width: 54px; }
    .buy { display: flex; justify-content: space-between; align-items: center; flex: none; min-height: 52px; margin: 0 24px; padding: 0 18px; border: 0; border-radius: 6px; background: #a82a63; color: #fff; font-weight: 600; }
    .buy:hover:enabled { background: #8d1f51; }
    .buy b { font-size: 18px; }
    @media (max-width: 560px) {
      .buckets { padding: 0 12px; gap: 4px; }
      .buckets button { font-size: 12px; }
      .buckets svg { width: 44px; }
    }
  `;
}
