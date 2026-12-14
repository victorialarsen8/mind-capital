import assert from "node:assert/strict";
import test from "node:test";
import { editionNumber, greeting, memberNumber } from "../lib/membership";

test("edition numbers and greetings stay quiet and stable", () => {
  assert.equal(editionNumber("2026-01-01"), "No. 001");
  assert.equal(editionNumber("2026-12-14"), "No. 348");
  const morning = greeting("Victoria Larsen", "Asia/Dubai", new Date("2026-12-14T04:00:00Z"));
  assert.match(morning, /^Good morning, Victoria$/);
  assert.equal(memberNumber("same-id"), memberNumber("same-id"));
  assert.match(memberNumber("same-id"), /^\d{4}$/);
});
