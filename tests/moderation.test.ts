import assert from "node:assert/strict";
import test from "node:test";
import { abusive, overPostLimit, plainNote, relativeTime } from "../lib/moderation";

test("notes stay plain and an abusive line is refused", () => {
  assert.equal(plainNote("  hello   there \n"), "hello there");
  assert.equal(abusive("A careful disagreement."), false);
  assert.equal(abusive("what the fuck"), true);
  assert.equal(abusive("class"), false);
});

test("ten notes in an hour is the limit", () => {
  const now = Date.parse("2026-12-15T08:00:00.000Z");
  const recent = Array.from({ length: 10 }, (_, index) => new Date(now - index * 60_000).toISOString());
  assert.equal(overPostLimit(recent, now), true);
  assert.equal(overPostLimit(recent.slice(0, 9), now), false);
  assert.equal(relativeTime(new Date(now - 5 * 60_000).toISOString(), now), "5 min ago");
});
