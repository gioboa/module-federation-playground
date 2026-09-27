import assert from "node:assert/strict";
import { test } from "node:test";
import { createCinema, type Film, restore } from "../src/cinema.ts";
import { createClock } from "../src/clock.ts";
import { type Credits, readCredits, writeCredits } from "../src/credits.ts";
import { pulse, random, span } from "../src/easing.ts";
import { distance, HALL, placeOf, priceOf, seatIds, takenSeats, viewAngle } from "../src/hall.ts";

const credits: Credits = {
  title: "Meridiana", director: "Livia Morandi", year: 2026, minutes: 104, line: "A day without clocks.",
  paper: "#fbf1dc", ink: "#2b1d4f", accent: "#e8912d", still: 20,
};
const film: Film = { id: "meridiana", ...credits };
const show = { id: "meridiana/2026-12-30/21:00", film: "meridiana", day: "2026-12-30", time: "21:00" };

function open() {
  const saved = new Map<string, string>();
  const cinema = createCinema({ getItem: (key) => saved.get(key) ?? null, setItem: (key, value) => void saved.set(key, value) });
  cinema.announce([film]);
  cinema.show("meridiana");
  cinema.enter(show);
  return { cinema, saved };
}
const free = (cinema: ReturnType<typeof createCinema>) => seatIds.filter((id) => !cinema.get().taken.includes(id));

test("moments, fades and dice are predictable", () => {
  assert.equal(span(5, 0, 10), 0.5);
  assert.equal(span(20, 0, 10), 1);
  assert.equal(pulse(5, 0, 10), 1);
  assert.equal(pulse(11, 0, 10), 0);
  const [a, b] = [random(3), random(3)];
  assert.deepEqual([a(), a(), a()], [b(), b(), b()]);
});
