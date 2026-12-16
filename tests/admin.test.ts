import assert from "node:assert/strict";
import test from "node:test";
import { createClient } from "@libsql/client";
import { adminAccess, dubaiDayStart, filterMembers, loadOverview, loadRoster, membersCsv, sortMembers, streaks } from "../lib/admin";
import { roleForEmail } from "../lib/config";
import { resetDbForTests, run } from "../lib/db";
import { recordSignIn } from "../lib/store";
import { shiftDate, zonedClock } from "../lib/time";

test("admin role follows the email list, including removal", () => {
  const previous = process.env.ADMIN_EMAILS;
  delete process.env.ADMIN_EMAILS;
  assert.equal(roleForEmail("Victoria@DivaDubai.com"), "admin");
  assert.equal(roleForEmail("reader@mindcapital.test"), "member");
  process.env.ADMIN_EMAILS = "ada@example.com";
  assert.equal(roleForEmail("ada@example.com"), "admin");
  assert.equal(roleForEmail("victoria@divadubai.com"), "member");
  assert.equal(adminAccess("admin"), "allow");
  assert.equal(adminAccess("member"), "missing");
  assert.equal(adminAccess(undefined), "missing");
  if (previous === undefined) delete process.env.ADMIN_EMAILS;
  else process.env.ADMIN_EMAILS = previous;
});

test("a streak counts only an unbroken run that reaches today or yesterday", () => {
  const today = "2026-12-16";
  assert.deepEqual(streaks(["2026-12-14", "2026-12-15", "2026-12-16"], today), { current: 3, longest: 3 });
  assert.deepEqual(streaks(["2026-12-01", "2026-12-02", "2026-12-03", "2026-12-04", "2026-12-15"], today), { current: 1, longest: 4 });
  assert.deepEqual(streaks(["2026-12-10", "2026-12-11", "2026-12-12"], today), { current: 0, longest: 3 });
});

test("member stats count activity and never return private writing", async () => {
  const previousDb = process.env.DATABASE_URL;
  const previousTurso = process.env.TURSO_DATABASE_URL;
  delete process.env.DATABASE_URL;
  delete process.env.TURSO_DATABASE_URL;
  const client = createClient({ url: ":memory:" });
  resetDbForTests(client);
  try {
    const today = zonedClock("Asia/Dubai").localDate;
    const yesterday = shiftDate(today, -1);
    const older = shiftDate(today, -40);
    const now = new Date().toISOString();
    const secret = "private journal line that must stay hidden";
    const mentorSecret = "private mentor reply that must stay hidden";
    await run(
      `INSERT INTO users (id, email, password_hash, name, role, onboarding_complete, profile_json, created_at, updated_at)
       VALUES (?, ?, 'not-a-password', ?, 'member', 1, ?, ?, ?)`,
      ["user-a", "ada@example.com", "Ada Example", JSON.stringify({ deliveryChoice: "both" }), older, older],
    );
    await run(
      `INSERT INTO users (id, email, password_hash, name, role, onboarding_complete, profile_json, created_at, updated_at)
       VALUES (?, ?, 'not-a-password', ?, 'member', 0, '{}', ?, ?)`,
      ["user-b", "bea@example.com", "Bea Example", now, now],
    );
    await recordSignIn("user-a");
    for (const date of [today, yesterday, shiftDate(today, -2), shiftDate(today, -10), shiftDate(today, -11), shiftDate(today, -12), shiftDate(today, -13), shiftDate(today, -14)]) {
      await run(
        "INSERT INTO assignments (id, user_id, local_date, thought_id, created_at) VALUES (?, 'user-a', ?, 'thought', ?)",
        [`as-${date}`, date, now],
      );
    }
    await run(
      "INSERT INTO challenge_responses (id, user_id, challenge_id, local_date, created_at, updated_at, reflection) VALUES ('c1', 'user-a', 'one', ?, ?, ?, ?)",
      [today, now, now, secret],
    );
    await run(
      "INSERT INTO challenge_responses (id, user_id, challenge_id, local_date, created_at, updated_at) VALUES ('c2', 'user-a', 'two', ?, ?, ?)",
      [today, now, now],
    );
    await run(
      "INSERT INTO bookmarks (id, user_id, content_type, content_id, created_at) VALUES ('b1', 'user-a', 'thought', 'thought', ?)",
      [now],
    );
    await run(
      `INSERT INTO journal_entries (id, user_id, local_date, observations, created_at, updated_at) VALUES ('j1', 'user-a', ?, ?, ?, ?)`,
      [today, secret, now, now],
    );
    await run(
      "INSERT INTO mentor_threads (id, user_id, mode, created_at, updated_at) VALUES ('t1', 'user-a', 'guide', ?, ?)",
      [now, now],
    );
    await run("INSERT INTO mentor_messages (id, thread_id, role, content, created_at) VALUES ('m1', 't1', 'user', ?, ?)", [mentorSecret, now]);
    await run("INSERT INTO mentor_messages (id, thread_id, role, content, created_at) VALUES ('m2', 't1', 'assistant', ?, ?)", [mentorSecret, now]);

    const roster = await loadRoster(today);
    const ada = roster.find((member) => member.email === "ada@example.com");
    const bea = roster.find((member) => member.email === "bea@example.com");
    assert.ok(ada);
    assert.ok(bea);
    assert.equal(ada.days, 8);
    assert.equal(ada.thoughts, 8);
    assert.equal(ada.currentStreak, 3);
    assert.equal(ada.longestStreak, 5);
    assert.equal(ada.challenges, 2);
    assert.equal(ada.saved, 1);
    assert.equal(ada.journal, 1);
    assert.equal(ada.mentor, 1);
    assert.equal(ada.delivery, "Morning note and home screen");
    assert.equal(ada.onboarded, true);
    assert.equal(ada.loginCount, 1);
    assert.ok(ada.lastSignIn >= dubaiDayStart(today));
    assert.equal(bea.days, 0);
    assert.equal(bea.onboarded, false);

    const { overview, chart } = await loadOverview(roster, today);
    assert.equal(overview.total, 2);
    assert.equal(overview.newWeek, 1);
    assert.equal(overview.newMonth, 1);
    assert.equal(overview.signedToday, 1);
    assert.equal(overview.signedWeek, 1);
    assert.equal(overview.signedMonth, 1);
    assert.equal(overview.activeToday, 1);
    assert.equal(overview.averageDays, 4);
    assert.equal(overview.averageChallenges, 1);
    assert.equal(chart.length, 30);
    assert.equal(chart[chart.length - 1]?.count, 1);
    assert.equal(chart.find((day) => day.date === shiftDate(today, -10))?.count, 1);

    const searched = sortMembers(filterMembers(roster, "bea@"), "name", "asc");
    assert.deepEqual(searched.map((member) => member.name), ["Bea Example"]);
    const csv = membersCsv(roster);
    assert.match(csv, /Ada Example/);
    assert.doesNotMatch(csv, /not-a-password/);
    assert.equal(JSON.stringify({ roster, overview, chart }).includes(secret), false);
    assert.equal(JSON.stringify({ roster, overview, chart }).includes(mentorSecret), false);
    assert.equal(JSON.stringify(roster).includes("password"), false);
  } finally {
    resetDbForTests(null);
    client.close();
    if (previousDb === undefined) delete process.env.DATABASE_URL;
    else process.env.DATABASE_URL = previousDb;
    if (previousTurso === undefined) delete process.env.TURSO_DATABASE_URL;
    else process.env.TURSO_DATABASE_URL = previousTurso;
  }
});
