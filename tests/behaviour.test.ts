import assert from "node:assert/strict";
import test from "node:test";
import { hashPassword, verifyPassword } from "../lib/password";
import { buildMonthlyReview, buildWeeklyReview } from "../lib/review-build";

test("passwords verify only against the hash that was stored", async () => {
  const hash = await hashPassword("a-long-password");
  assert.equal(await verifyPassword("a-long-password", hash), true);
  assert.equal(await verifyPassword("a-long-passworD", hash), false);
  assert.equal(await verifyPassword("a-long-password", "scrypt:nope:00"), false);
});

test("reviews omit the journal unless the reader allowed it, and do not score the person", () => {
  const weekly = buildWeeklyReview({
    periodKey: "2026-W50",
    start: "2026-12-08",
    end: "2026-12-14",
    thoughts: [
      { date: "2026-12-08", slug: "a", theme: "wealth", subtopic: "Incentives", question: "What does the bonus pay for?", attribution: "Munger" },
    ],
    journal: null,
    book: { slug: "meditations", title: "Meditations", authors: "Marcus Aurelius" },
    thinker: { slug: "ada-lovelace", name: "Ada Lovelace" },
    challenge: { slug: "name-an-assumption", title: "Name an assumption", prompt: "Find one." },
  });
  assert.equal(weekly.journal.included, false);
  const monthly = buildMonthlyReview({
    periodKey: "2026-12",
    thoughts: [
      { date: "2026-12-08", slug: "a", theme: "wealth", subtopic: "Incentives", question: "What does the bonus pay for?", attribution: "Munger" },
    ],
    models: [],
    journal: null,
    actionLines: ["Action points stay in your journal until you permit reviews to read them."],
  });
  const text = JSON.stringify({ weekly, monthly }).toLowerCase();
  assert.match(text, /not a measure|not a diagnosis|tentative/);
  assert.equal(text.includes("iq"), false);
  assert.equal(text.includes("personality type"), false);
});
