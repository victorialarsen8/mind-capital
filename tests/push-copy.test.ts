import assert from "node:assert/strict";
import test from "node:test";
import { thoughtNotification } from "../lib/push";

test("the morning note uses the thought and its attribution", () => {
  const short = thoughtNotification("Know thyself.", "Socrates");
  assert.equal(short.title, "Mind Capital");
  assert.equal(short.body, "Know thyself. — Socrates");
  const long = thoughtNotification(`${"word ".repeat(80)}end.`, "A long attribution name");
  assert.ok(long.body.length <= 180);
  assert.ok(long.body.endsWith("— A long attribution name"));
  assert.ok(long.body.includes("…"));
});
