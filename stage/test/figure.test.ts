import assert from "node:assert/strict";
import { test } from "node:test";
import { ballAt, type Card, type Lineup, Match, moveAt, type Player } from "@vetro/court";
import type { Mesh } from "three";

// The figures print their shirts on a canvas. Here nobody looks at them.
const pen = new Proxy({}, { get: (_, key) => (key === "measureText" ? () => ({ width: 100 }) : () => {}), set: () => true });
Object.assign(globalThis, { document: { createElement: () => ({ getContext: () => pen }) } });
const { createFigure } = await import("../src/figure.ts");

const FRAME = 1 / 60;
const steady: Player = {
  play: ({ ball, volley, random }) => ({
    shot: ball.y > 1.85 ? (random() < 0.4 ? "remate" : "vibora") : random() < 0.3 ? "globo" : volley ? "volea" : "derecha",
    x: random() * 8 - 4, depth: 4 + random() * 4, pace: random() * 0.7,
  }),
};
const lineup = ["right", "left", "right", "left"].map((hand, i) => ({
  id: String(i), player: steady,
  card: { name: "Test", hand, style: "", built: "", skills: { speed: 0.6, power: 0.6, touch: 0.6 } } as Card,
})) as unknown as Lineup;

/** Plays a match for a while, frame by frame, and stops exactly at every hit as well. */
function watch(seconds: number, see: (figures: ReturnType<typeof createFigure>[], time: number, step: number) => void) {
  const match = new Match(lineup, 12);
  match.play(seconds + 5);
  const figures = ([0, 0, 1, 1] as const).map(createFigure);
  figures.forEach((figure, i) => figure.dress(lineup[i]!, true));
  const hits = match.rallies.flatMap(({ contacts }) => contacts.map(({ at }) => at));
  const times = [...Array.from({ length: seconds / FRAME }, (_, i) => i * FRAME), ...hits.filter((at) => at < seconds)].sort((a, b) => a - b);
  let last = 0;
  for (const time of times) {
    const rally = match.rallyAt(time)!;
    const contact = rally.contacts.findLast(({ at }) => at <= time);
    const ball = contact ? ballAt(contact.flight, time) : ballAt({ arcs: rally.toss } as never, time);
    for (const figure of figures) figure.update(rally, time, time - last, time - last, ball);
    see(figures, time, time - last);
    last = time;
  }
  return match;
}

test("every racket meets the ball", () => {
  let match: Match | undefined;
  const rackets = new Map<number, { x: number; y: number; z: number }[]>();
  match = watch(240, (figures, time) => rackets.set(time, figures.map(({ group }) => group.children.find(({ type }) => type === "Group")!.position.clone())));
  let hits = 0;
  for (const { at, place, spot, shot } of match.rallies.flatMap(({ contacts }) => contacts)) {
    const racket = rackets.get(at)?.[place];
    if (!racket) continue;
    hits++;
    const far = Math.hypot(racket.x - spot.x, racket.y - spot.y, racket.z - spot.z);
    assert.ok(far < 0.07, `${shot} at ${at.toFixed(2)} misses by ${far.toFixed(2)} m`);
  }
  assert.ok(hits > 60);
});

test("the ball is in a hand before it is dropped", () => {
  const match = new Match(lineup, 12);
  match.play(200);
  for (const rally of match.rallies.slice(0, 8)) {
    const { serving, toss, start } = rally;
    const figure = createFigure(serving < 2 ? 0 : 1, serving);
    figure.dress(lineup[serving]!, true);
    const [drop] = toss;
    for (let time = start; time < drop!.start; time += FRAME) figure.update(rally, time, FRAME, FRAME, drop!.from);
    const palms = figure.group.children.filter((part) => part.userData.palm);
    const far = Math.min(...palms.map(({ position }) => position.distanceTo(drop!.from as never)));
    assert.ok(palms.length === 2 && far < 0.12, `it floats ${far.toFixed(2)} m away`);
  }
});

test("feet on the ground do not slide", () => {
  const slides: number[] = [];
  let before: { x: number; y: number; z: number }[] = [];
  watch(120, (figures, _, step) => {
    // Every leg is thigh, shin and foot.
    const feet = figures.flatMap(({ group }) => [2, 5].map((i) => (group.children[i] as Mesh).position.clone()));
    feet.forEach((foot, i) => {
      const old = before[i];
      if (old && step > 0.005 && foot.y < 0.05 && old.y < 0.05) slides.push(Math.hypot(foot.x - old.x, foot.z - old.z) / step);
    });
    before = feet;
  });
  slides.sort((a, b) => a - b);
  const most = slides[Math.floor(slides.length * 0.9)]!;
  assert.ok(most < 0.9, `one foot in ten slides at ${most.toFixed(2)} m/s`);
});

test("partners do not run through each other", () => {
  const match = new Match(lineup, 5);
  match.play(600);
  let closest = Infinity;
  for (const { contacts, moves, decided, start } of match.rallies) {
    for (let time = contacts[0]?.at ?? start; time < (decided ?? 600); time += 0.05) {
      for (const pair of [0, 2]) {
        const [one, two] = [pair, pair + 1].map((place) => moveAt(moves[place]!.findLast((move) => move.start <= time) ?? moves[place]![0]!, time));
        closest = Math.min(closest, Math.hypot(one!.x - two!.x, one!.z - two!.z));
      }
    }
  }
  assert.ok(closest > 0.45, `they came as close as ${closest.toFixed(2)} m`);
});
