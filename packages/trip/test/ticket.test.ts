import assert from "node:assert/strict";
import test from "node:test";
import { newTicket, TICKET } from "../src/ticket.ts";

test("uses only letters and digits that cannot be confused", () => {
  for (let i = 0; i < 200; i++) assert.match(newTicket(), TICKET);
});

