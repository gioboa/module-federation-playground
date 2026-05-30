import { code39 } from "./code39.ts";
import { svg } from "./dom.ts";

export function barcode(text: string) {
  const { bars, width } = code39(text);
  return svg(
    `0 0 ${width} 40`,
    bars.map((bar) => `<rect x="${bar.x}" width="${bar.width}" height="40"/>`).join(""),
    { class: "barcode", role: "img", "aria-label": `Barcode ${text}`, preserveAspectRatio: "none" },
  );
}
