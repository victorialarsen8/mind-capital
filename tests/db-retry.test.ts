import assert from "node:assert/strict";
import test from "node:test";
import { isTransientDbError } from "../lib/db";

test("a dropped Turso connection is treated as temporary", () => {
  const timeout = new TypeError("fetch failed");
  timeout.cause = Object.assign(new Error("connect ETIMEDOUT"), { code: "ETIMEDOUT" });
  assert.equal(isTransientDbError(timeout), true);
  assert.equal(isTransientDbError(Object.assign(new Error("socket hang up"), { code: "ECONNRESET" })), true);
  assert.equal(isTransientDbError(new Error("no such column: plain_words")), false);
});
