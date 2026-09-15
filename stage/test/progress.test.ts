import assert from "node:assert/strict";
import { test } from "node:test";
import { restore } from "../src/progress.ts";

const fresh = { beaten: [], weapon: "", best: {}, summoned: [], assist: false, sound: true };

test("a new player starts with nothing but the sound on", () => {
  assert.deepEqual(restore(null), fresh);
  assert.deepEqual(restore("nonsense"), fresh);
});

test("damaged progress keeps what makes sense", () => {
  assert.deepEqual(
    restore({ beaten: ["domino", 4], weapon: 9, best: { domino: 1200, carillon: "many" }, summoned: "all", assist: true, sound: false }),
    { beaten: ["domino"], weapon: "", best: { domino: 1200 }, summoned: [], assist: true, sound: false },
  );
});
