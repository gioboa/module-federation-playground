import assert from "node:assert/strict";
import { test } from "node:test";
import { aim } from "../src/aim.ts";
import { fair, readCard, TALENT } from "../src/card.ts";
import { BALL, type Team } from "../src/dimensions.ts";
import { ballAt, fly } from "../src/flight.ts";
import { type Lineup, Match, type Slot } from "../src/match.ts";
import { moveAt, redirect } from "../src/moves.ts";
import { outcomeOf } from "../src/outcome.ts";
import type { Player, Situation } from "../src/player.ts";
import { award, isGoldenPoint, LOVE, pointNames, type Score } from "../src/score.ts";
import { countShots } from "../src/tally.ts";
import { Tape } from "../src/tape.ts";

const near = (actual: number, expected: number, margin = 1e-6) =>
  assert.ok(Math.abs(actual - expected) < margin, `${actual} is not ${expected}`);
const from = { x: 1, y: 1, z: 7 };
const launch = { at: 0, from, team: 0 as Team, bounce: 0.7, skid: 0.8 };
const steady: Player = { play: ({ random }) => ({ shot: "derecha", x: random() * 6 - 3, depth: 7, pace: 0.4 }) };
const slot = (id: string, player = steady): Slot => ({
  id, player, card: { name: id, hand: "right", style: "", built: "", skills: { speed: 0.6, power: 0.6, touch: 0.6 } },
});
const four = (player?: Player) => ["a", "b", "c", "d"].map((id) => slot(id, player)) as unknown as Lineup;

test("a shot lands where it was aimed", () => {
  const flight = fly({ ...launch, speed: aim(from, -2, -6, 14) });
  const { spot, what } = flight.touches[0]!;
  assert.equal(what, "floor");
  near(spot.x, -2);
  near(spot.z, -6, 1e-4);
  near(spot.y, BALL);
  assert.equal(flight.verdict, "bounced");
});

test("the path has no gaps", () => {
  const { arcs } = fly({ ...launch, speed: aim(from, -4, -8.5, 20) });
  for (const [i, arc] of arcs.slice(1).entries()) near(arc.start, arcs[i]!.end);
});

test("a deep ball comes back from the glass", () => {
  const { touches } = fly({ ...launch, speed: aim(from, 0, -8, 16) });
  assert.deepEqual(touches.slice(0, 2).map(({ what }) => what), ["floor", "glass"]);
  near(touches[1]!.spot.z, -10 + BALL, 1e-6);
});

test("glass before floor is out, and so is a serve past the line", () => {
  assert.equal(fly({ ...launch, speed: { x: 0, y: 2, z: -30 } }).verdict, "out");
  assert.equal(fly({ ...launch, speed: aim(from, -2, -8, 12), box: -1 }).verdict, "out");
  assert.equal(fly({ ...launch, speed: aim(from, 2, -5, 12), box: -1 }).verdict, "out");
  assert.equal(fly({ ...launch, speed: aim(from, -2, -5, 12), box: -1 }).verdict, "bounced");
});

test("the net stops a low ball", () => {
  const flight = fly({ ...launch, speed: { x: 0, y: 0, z: -14 }, from: { ...from, z: 4, y: 0.7 } });
  assert.equal(flight.verdict, "net");
  assert.ok(ballAt(flight, flight.end + 0.3).z > 0);
});

test("a ball that brushes the tape drops on the other side, and a serve is repeated", () => {
  const low = { from: { x: 0, y: 0.915, z: 0.5 }, speed: { x: -0.5, y: 0, z: -14 } };
  const rally = fly({ ...launch, ...low });
  assert.ok(rally.cord);
  assert.equal(rally.verdict, "bounced");
  assert.ok(rally.touches.find(({ what }) => what === "floor")!.spot.z < 0);
  assert.equal(fly({ ...launch, ...low, box: -1 }).verdict, "let");
});

test("sidespin moves the ball only after the bounce", () => {
  const shot = { ...launch, speed: aim(from, 0, -6, 14) };
  const [plain, spun] = [fly(shot), fly({ ...shot, kick: 2 })];
  assert.deepEqual(plain.touches[0], spun.touches[0]);
  assert.ok(ballAt(spun, spun.touches[0]!.at + 0.2).x > ballAt(plain, plain.touches[0]!.at + 0.2).x + 0.2);
});

test("a hard smash leaves the court", () => {
  const high = { x: 0, y: 2.7, z: 2 };
  const flight = fly({ ...launch, from: high, speed: { x: 0, y: -17, z: -27 }, bounce: 0.86, skid: 0.9 });
  assert.equal(flight.verdict, "over");
  assert.equal(flight.exit, "back");
});

test("runs keep their speed when they change direction", () => {
  const run = { start: 0, end: 1, from: { x: 0, z: 0 }, to: { x: 3, z: 1 }, speed: { x: 0, z: 0 } };
  const before = moveAt(run, 0.4);
  const after = moveAt(redirect(run, 0.4, { x: -1, z: 0 }, 1.2), 0.4);
  for (const key of ["x", "z", "vx", "vz"] as const) near(after[key], before[key]);
});

const play = (score: Score, points: string) => [...points].reduce((now, team) => award(now, Number(team) as Team), score);

test("games, golden point, tie-break and match", () => {
  assert.deepEqual(pointNames(play(LOVE, "001")), ["30", "15"]);
  const gold = play(LOVE, "000111");
  assert.ok(isGoldenPoint(gold));
  assert.deepEqual(award(gold, 1).games, [0, 1]);
  const even: Score = { ...LOVE, games: [6, 6] };
  assert.deepEqual(play(even, "0000000").sets, [[7, 6]]);
  assert.equal(play(even, "000000111111" + "0").sets.length, 0);
  assert.deepEqual(play({ ...LOVE, games: [6, 5] }, "1111").games, [6, 6]);
  assert.equal(play({ ...LOVE, sets: [[6, 2]], games: [5, 1] }, "0000").winner, 0);
});

test("the same seed plays the same match", () => {
  const [one, two, three] = [5, 5, 6].map((seed) => {
    const match = new Match(four(), seed);
    match.play(300);
    return JSON.stringify(match.rallies.map(({ contacts }) => contacts.map(({ at, shot }) => [at, shot])));
  });
  assert.equal(one, two);
  assert.notEqual(one, three);
});

test("a match ends with a winner, and every hit starts where the ball was", () => {
  const match = new Match(four(), 3);
  match.play(20_000);
  assert.notEqual(match.score.winner, undefined);
  for (const { contacts } of match.rallies) {
    for (const [i, contact] of contacts.slice(1).entries()) {
      const ball = ballAt(contacts[i]!.flight, contact.at);
      near(ball.x, contact.spot.x);
      near(ball.y, contact.spot.y);
      assert.ok(Math.floor(contact.place / 2) !== Math.floor(contacts[i]!.place / 2), "nobody hits twice");
    }
  }
});

test("a serve is hit when the ball comes up from its bounce", () => {
  const match = new Match(four(), 3);
  match.play(60);
  for (const { toss, contacts } of match.rallies) {
    const serve = contacts[0];
    if (!serve) continue;
    assert.equal(serve.at, toss.at(-1)!.end);
    near(serve.spot.y, 0.68, 1e-3);
  }
});

test("players always look at the net from the same side", () => {
  const seen: Situation[] = [];
  const watcher: Player = { play: (situation) => (seen.push(situation), steady.play(situation)) };
  new Match(four(watcher), 2).play(200);
  assert.ok(seen.length > 20);
  for (const { me, mate, ball, rivals } of seen) {
    assert.ok(me.z > 0 && mate.z > 0 && ball.z > 0);
    assert.ok(rivals.every(({ z }) => z < 0));
  }
});

test("broken players lob instead of stopping the match", () => {
  const broken = [
    { play: () => { throw new Error("no idea"); } },
    { play: () => ({ shot: "constructor", x: 0, depth: 5, pace: 1 }) },
    { play: () => ({ shot: "globo", x: NaN, depth: 5, pace: 1 }) },
    { play: () => undefined },
  ] as unknown as Player[];
  const match = new Match(broken.map((player, i) => slot(String(i), player)) as unknown as Lineup, 4);
  match.play(200);
  const hits = match.rallies.flatMap(({ contacts }) => contacts).filter(({ shot }) => shot !== "saque");
  assert.ok(hits.length > 10 && hits.every(({ broken }) => broken));
});

test("a substitute takes over within the rally", () => {
  const match = new Match(four(), 1);
  let time = 0;
  while ((match.rally?.contacts.length ?? 0) < 3) match.play((time += 0.1));
  for (let place = 0; place < 4; place++) match.substitute(place, slot(`new${place}`));
  const { id } = match.rally!;
  while (match.rally!.contacts.length < 4 && match.rally!.id === id) match.play((time += 0.1));
  assert.match(match.rallies[id]!.contacts[3]!.slot.id, /^new/);
  assert.equal(match.lineupAt(0)[0].id, "a");
});

test("nobody gets more talent than the others", () => {
  const { speed, power, touch } = fair({ speed: 9, power: 1, touch: 1 });
  near(speed + power + touch, TALENT);
  assert.equal(readCard({ name: "shop" }), undefined);
  assert.equal(readCard({ player: { name: "Galán", skills: { speed: 1 } } })?.hand, "right");
});

test("a kit is worn complete or not at all", () => {
  const racket = { brand: "adidas", color: "#000000", ink: "#ffffff" };
  const kit = { shirt: "#ffffff", trim: "#000000", shorts: "#000000", shoes: "#ffffff", racket };
  const read = (kit: unknown) => readCard({ player: { name: "Tapia", skills: {}, kit } })?.kit;
  assert.deepEqual(read(kit), kit);
  assert.equal(read({ ...kit, shirt: "url(x)" }), undefined);
  assert.equal(read({ shirt: "#ffffff" }), undefined);
  assert.equal(read(undefined), undefined);
});

test("the tape goes back without changing the match, and catches up", () => {
  const tape = new Tape();
  tape.start(four(), 8);
  for (let i = 0; i < 600; i++) tape.advance(1 / 60);
  const { live } = tape;
  const rallies = tape.match!.rallies.length;
  tape.seek(live - 5);
  assert.equal(tape.isLive, false);
  tape.advance(1);
  assert.equal(tape.live, live);
  tape.advance(6);
  assert.equal(tape.isLive, true);
  assert.ok(tape.match!.rallies.length >= rallies);
});

test("winners meet, and every end has a name", () => {
  const match = new Match(four(), 9);
  match.play(400);
  for (const rally of match.rallies) {
    if (rally.decided === undefined) continue;
    assert.ok(outcomeOf(rally));
    if (rally.winner === undefined || rally.end! > 400) continue;
    const [one, two] = [0, 1].map((i) => moveAt(rally.moves[rally.winner! * 2 + i]!.at(-1)!, rally.end!));
    assert.ok(Math.hypot(one!.x - two!.x, one!.z - two!.z) < 2, "they stand together");
  }
});

test("nobody runs faster than a person can", () => {
  const match = new Match(four(), 21);
  match.play(900);
  for (const { moves } of match.rallies) {
    for (const track of moves) {
      track.forEach((move, i) => {
        for (let time = move.start; time < Math.min(move.end, track[i + 1]?.start ?? Infinity); time += 0.05) {
          const { vx, vz } = moveAt(move, time);
          assert.ok(Math.hypot(vx, vz) < 9, `${Math.hypot(vx, vz).toFixed(1)} m/s at ${time.toFixed(1)}`);
        }
      });
    }
  }
});

test("every point is counted once", () => {
  const match = new Match(four(), 9);
  match.play(400);
  const tallies = countShots(match.rallies);
  const points = match.rallies.filter(({ winner }) => winner !== undefined).length;
  assert.equal(tallies.reduce((sum, { winners, errors }) => sum + winners + errors, 0), points);
});
