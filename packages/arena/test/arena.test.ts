import assert from "node:assert/strict";
import { test } from "node:test";
import { arc, TAU, turnTowards } from "../src/angles.ts";
import { createGame } from "../src/game.ts";
import { type GiantSign, readSign, writeSign } from "../src/sign.ts";

const sign: GiantSign = {
  title: "Girandola",
  epithet: "Never the same way twice",
  weapon: "Paper blades",
  world: { skyTop: "#ff7a59", skyLow: "#ffd9a8", floor: "#fff1dc", line: "#ff9a76", bullet: "#d4213d", ink: "#5a1220" },
};

test("an arc takes the short way round", () => {
  assert.ok(Math.abs(arc(0.1, TAU - 0.1) + 0.2) < 1e-9);
  assert.ok(Math.abs(arc(TAU - 0.1, 0.1) - 0.2) < 1e-9);
});

test("turning stops at the target", () => {
  assert.equal(turnTowards(0, 1, 0.25), 0.25);
  assert.ok(Math.abs(turnTowards(0, 0.1, 0.25) - 0.1) < 1e-9);
});

test("watchers hear about real changes only", () => {
  const game = createGame();
  const seen: number[] = [];
  const leave = game.watch(({ score }) => seen.push(score));
  game.set({ score: 0 });
  game.set({ score: 10 });
  leave();
  game.set({ score: 20 });
  assert.deepEqual(seen, [0, 10]);
});

test("commands reach whoever serves", () => {
  const game = createGame();
  const heard: string[] = [];
  const leave = game.serve(({ type }) => heard.push(type));
  game.send({ type: "start" });
  leave();
  game.send({ type: "again" });
  assert.deepEqual(heard, ["start"]);
});

test("a sign survives the trip through a manifest", () => {
  assert.deepEqual(readSign(JSON.parse(JSON.stringify(writeSign(sign)({ stats: { id: "girandola" } })))), sign);
});

test("a manifest without a proper sign is not a giant", () => {
  assert.equal(readSign(null), undefined);
  assert.equal(readSign({ id: "hud" }), undefined);
  assert.equal(readSign({ giant: { ...sign, world: { ...sign.world, ink: "red;}" } } }), undefined);
  assert.equal(readSign({ giant: { ...sign, title: "" } }), undefined);
});
