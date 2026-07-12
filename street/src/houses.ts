import { $ } from "./dom.ts";

const WALLS = ["#e9b872", "#d98f6c", "#eacb98", "#c9785d", "#e3a57f", "#d9b48b"];
const SHUTTERS = ["#3f6b57", "#5a7d8c", "#7a4b3a", "#476a4b"];

/** Draws the houses behind the stalls. The same street every time, no two houses alike. */
export function buildHouses() {
  const parts: string[] = [];
  let x = 0;
  for (let i = 0; x < 2400; i++) {
    const width = 170 + ((i * 53) % 90);
    const top = 20 + ((i * 37) % 70);
    const columns = width > 215 ? 3 : 2;
    const gap = width / columns;
    const shutter = SHUTTERS[(i * 3) % SHUTTERS.length];
    parts.push(`<rect x="${x}" y="${top}" width="${width}" height="${620 - top}" fill="${WALLS[i % WALLS.length]}"/>`);
    parts.push(`<path d="M${x - 6} ${top}h${width + 12}l-10-14H${x + 4}z" fill="#a4513a"/>`);
    for (let row = 0; row < 3; row++) {
      for (let column = 0; column < columns; column++) {
        const wx = x + gap * column + gap / 2 - 13;
        const wy = top + 40 + row * 120;
        const open = (i + row * 2 + column) % 3 !== 0;
        parts.push(`<rect x="${wx}" y="${wy}" width="26" height="54" fill="${open ? "#4b4a55" : shutter}"/>`);
        if (open) parts.push(`<path d="M${wx - 15} ${wy}h13v54h-13zM${wx + 28} ${wy}h13v54h-13z" fill="${shutter}"/>`);
        parts.push(`<path d="M${wx - 4} ${wy + 56}h34v5h-34z" fill="#fff" opacity=".55"/>`);
      }
    }
    x += width;
  }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${x}" height="620" viewBox="0 0 ${x} 620">${parts.join("")}</svg>`;
  const houses = $("houses");
  houses.style.backgroundImage = `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;

  // The houses are further away than the stalls, so they pass by more slowly.
  const street = $("street");
  const move = () => houses.style.setProperty("--walked", `${street.scrollLeft * -0.35}px`);
  street.addEventListener("scroll", move, { passive: true });
}
