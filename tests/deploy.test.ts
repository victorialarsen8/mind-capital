import assert from "node:assert/strict";
import test from "node:test";
import { databaseAuthToken, databaseUrl } from "../lib/db";
import { timeReached } from "../lib/time";

test("a daily dispatch treats every clock time as due", () => {
  assert.equal(timeReached("08:00", "20:30", "day"), true);
  assert.equal(timeReached("08:00", "08:10", "hour"), true);
  assert.equal(timeReached("08:00", "09:00", "hour"), false);
  assert.equal(timeReached("08:00", "08:00", "minute"), true);
});

test("Turso integration names are used when the app names are empty", () => {
  const previous = {
    DATABASE_URL: process.env.DATABASE_URL,
    DATABASE_AUTH_TOKEN: process.env.DATABASE_AUTH_TOKEN,
    TURSO_DATABASE_URL: process.env.TURSO_DATABASE_URL,
    TURSO_AUTH_TOKEN: process.env.TURSO_AUTH_TOKEN,
  };
  delete process.env.DATABASE_URL;
  delete process.env.DATABASE_AUTH_TOKEN;
  process.env.TURSO_DATABASE_URL = "libsql://example.turso.io";
  process.env.TURSO_AUTH_TOKEN = "turso-token";
  try {
    assert.equal(databaseUrl(), "libsql://example.turso.io");
    assert.equal(databaseAuthToken(), "turso-token");
    process.env.DATABASE_URL = "libsql://preferred.turso.io";
    process.env.DATABASE_AUTH_TOKEN = "preferred-token";
    assert.equal(databaseUrl(), "libsql://preferred.turso.io");
    assert.equal(databaseAuthToken(), "preferred-token");
  } finally {
    for (const [key, value] of Object.entries(previous)) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
  }
});
