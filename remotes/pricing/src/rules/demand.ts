import type { Rule } from "./line.ts";

/** Extra charged by local hour: commuters by day, bars by night. */
export function demandAt(at: number) {
  const date = new Date(at);
  const hour = date.getHours();
  const weekend = date.getDay() % 6 === 0;
  if (!weekend && ((hour >= 7 && hour < 10) || (hour >= 17 && hour < 20))) return 0.25;
  if (hour >= 22 || hour < 4) return 0.4;
  return 0;
}

export const demand: Rule = ({ at }, subtotal) => {
  const extra = demandAt(at);
  return extra ? { label: `Busy now, +${extra * 100}%`, amount: Math.round(subtotal * extra) } : undefined;
};
