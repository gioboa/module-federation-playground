import "./raw-loader.ts";
import assert from "node:assert/strict";
import { beforeEach, test } from "node:test";
import { rehearse } from "./bot.ts";

const giants = ["girandola", "carillon", "domino", "orologio", "specchio"];
const load = (name: string) => import(`../../giants/${name}/src/giant.ts`);
const arm = async (name: string) => (await import(`../../giants/${name}/src/weapon.ts`)).weapon;

// The same dice for every run.
beforeEach(() => {
  let seed = 7;
  Math.random = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
});

for (const name of giants) {
  test(`${name} can be beaten by somebody who dodges, not by somebody who sleeps`, async () => {
    const giant = await load(name);
    const alert = rehearse(giant);
    const asleep = rehearse(giant, { idle: true });
    assert.equal(alert.ended, "won");
    assert.equal(asleep.ended, "lost");
    assert.ok(alert.most < 1400, "bullets are never dropped");
  });
}

test("every weapon does its work in about the same time", async () => {
  const giant = await load("girandola");
  for (const name of giants) {
    const { ended, time } = rehearse(giant, { weapon: await arm(name) });
    assert.equal(ended, "won");
    assert.ok(time > 25 && time < 110, `${name} took ${time} seconds`);
  }
});
