export type Skills = { speed: number; power: number; touch: number };

/** What a player wears and plays with. All colours are #rrggbb. */
export type Kit = {
  shirt: string;
  trim: string;
  shorts: string;
  shoes: string;
  racket: { brand: string; color: string; ink: string };
};

/** What the club knows about a player before any of their code is loaded. It travels in mf-manifest.json. */
export type Card = {
  name: string;
  hand: "right" | "left";
  /** One sentence about how they play. */
  style: string;
  skills: Skills;
  /** What the app is built with. */
  built: string;
  /** Without one, they play in the colours of the pair. */
  kit?: Kit;
};

/** Everybody gets the same amount of talent, and chooses where to spend it. */
export const TALENT = 1.8;

export function fair({ speed, power, touch }: Skills): Skills {
  const wish = [speed, power, touch].map((value) => Math.min(1, Math.max(0.05, Number(value) || 0.05)));
  const scale = Math.min(1, TALENT / wish.reduce((sum, value) => sum + value, 0));
  const [s, p, t] = wish.map((value) => value * scale) as [number, number, number];
  return { speed: s, power: p, touch: t };
}

/** For the `manifest.additionalData` option of the federation plugin. */
export const writeCard = (card: Card) => ({ stats }: { stats: object }) => ({ ...stats, player: card });

/** A kit is only worn complete. */
function readKit(kit: Partial<Kit> | undefined): Kit | undefined {
  const { shirt, trim, shorts, shoes, racket } = kit ?? {};
  const colors = [shirt, trim, shorts, shoes, racket?.color, racket?.ink];
  if (!colors.every((color) => typeof color === "string" && /^#[0-9a-f]{6}$/i.test(color))) return;
  return { shirt, trim, shorts, shoes, racket: { ...racket, brand: String(racket!.brand ?? "").slice(0, 12) } } as Kit;
}

export function readCard(manifest: unknown): Card | undefined {
  const player = (manifest as { player?: Partial<Card> } | null)?.player;
  if (!player || typeof player.name !== "string" || !player.name.trim() || typeof player.skills !== "object") return;
  return {
    name: player.name.trim().slice(0, 14),
    hand: player.hand === "left" ? "left" : "right",
    style: String(player.style ?? "").slice(0, 140),
    skills: fair(player.skills as Skills),
    built: String(player.built ?? "").slice(0, 40),
    kit: readKit(player.kit),
  };
}
