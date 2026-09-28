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

test("the clock runs, loops, and stays where it is told", () => {
  let frame = (_now: number) => {};
  const clock = createClock((next) => (frame = next));
  clock.load(10, 9.9);
  clock.play();
  frame(1000);
  frame(1200);
  assert.ok(Math.abs(clock.seconds - 0.1) < 1e-9);
  clock.pause();
  frame(1400);
  clock.seek(4);
  assert.equal(clock.seconds, 4);
  clock.seek(99);
  assert.ok(clock.seconds < 10);
});

test("credits survive the trip through a manifest", () => {
  assert.deepEqual(readCredits(JSON.parse(JSON.stringify(writeCredits(credits)({ stats: { id: "meridiana" } })))), credits);
  assert.equal(readCredits({ id: "room" }), undefined);
  assert.equal(readCredits({ film: { ...credits, paper: "red;}" } }), undefined);
  assert.equal(readCredits(null), undefined);
});

test("every seat is inside the auditorium, and has its own place", () => {
  const places = seatIds.map(placeOf);
  assert.equal(new Set(places.map(({ x, z }) => `${x.toFixed(2)},${z.toFixed(2)}`)).size, 112);
  for (const { x, z } of places) assert.ok(Math.abs(x) < HALL.width / 2 - 0.4 && z < HALL.depth - 1 && z > 3);
  assert.throws(() => placeOf("Z1"));
  assert.throws(() => placeOf("A15"));
});

test("the back row is further away and sees a smaller screen", () => {
  assert.ok(distance("H7") > distance("A7") + 6);
  assert.ok(viewAngle("A7") > 80 && viewAngle("H7") < 45);
  assert.ok(priceOf("A1") < priceOf("H1"));
});

test("the same show has the same audience, and some room left", () => {
  assert.deepEqual(takenSeats("a"), takenSeats("a"));
  assert.notDeepEqual(takenSeats("a"), takenSeats("b"));
  for (const id of ["a", "b", "c", "d", "e", "f"]) assert.ok(takenSeats(id).length > 5 && takenSeats(id).length < 70);
});

test("choosing a seat sits down, and choosing it again gets up", () => {
  const { cinema } = open();
  const [first, second] = free(cinema);
  cinema.toggle(first);
  cinema.toggle(second);
  assert.equal(cinema.get().sitting, second);
  cinema.toggle(second);
  assert.deepEqual(cinema.get().chosen, [first]);
  assert.equal(cinema.get().sitting, first);
});

test("taken seats stay taken, and nobody buys the whole room", () => {
  const { cinema } = open();
  cinema.toggle(cinema.get().taken[0]);
  assert.deepEqual(cinema.get().chosen, []);
  for (const seat of free(cinema).slice(0, 9)) cinema.toggle(seat);
  assert.equal(cinema.get().chosen.length, 6);
});

test("a ticket keeps its picture, its price and its seats", () => {
  const { cinema, saved } = open();
  assert.equal(cinema.buy("data:image/png;base64,", 3), undefined);
  const seats = free(cinema).slice(0, 2);
  for (const seat of [...seats].reverse()) cinema.toggle(seat);
  const ticket = cinema.buy("data:image/png;base64,", 3)!;
  assert.deepEqual(ticket.seats, seats);
  assert.equal(ticket.price, seats.reduce((sum, seat) => sum + priceOf(seat), 0));
  assert.deepEqual(restore(JSON.parse([...saved.values()][0])), [ticket]);
  cinema.toggle(free(cinema)[5]);
  assert.equal(cinema.get().chosen.length, 2, "nothing changes after the purchase");
});

test("damaged tickets are thrown away", () => {
  assert.deepEqual(restore("nonsense"), []);
  assert.deepEqual(restore([null, 4, { id: "x" }, { id: "x", title: "y", paper: "", ink: "", frame: "javascript:1", price: 1, moment: 1, seats: [], show }]), []);
});
