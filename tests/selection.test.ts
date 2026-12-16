import assert from "node:assert/strict";
import test from "node:test";
import { SHARED_FROM } from "../lib/daily";
import { chooseSharedThought, type SharedHistory, type ThoughtCandidate } from "../lib/selection";
import { daysBetween, shiftDate } from "../lib/time";

const themes = ["business", "wealth", "power", "innovation", "psychology", "philosophy", "decision", "global"];

function candidates(count = 8): ThoughtCandidate[] {
  return themes.flatMap((theme, themeIndex) =>
    Array.from({ length: count }, (_, index) => ({
      id: `${theme}-${index}`,
      slug: `${theme}-${String(index).padStart(2, "0")}`,
      theme,
      difficulty: index % 2 === 0 ? "intermediate" : "advanced",
      thinkerSlug: `thinker-${themeIndex}`,
      verificationStatus: "verified",
      angleIds: ["default", "other"],
    })),
  );
}

function pick(date: string, history: SharedHistory[], pool = candidates()) {
  return chooseSharedThought({ localDate: date, candidates: pool, history });
}

test("the shared reading begins on 17 December 2026", () => {
  assert.equal(SHARED_FROM, "2026-12-17");
});

test("two readers with different interests receive the same thought and angle", () => {
  const pool = candidates();
  const history: SharedHistory[] = [{ thoughtId: "wealth-00", localDate: "2026-12-16", theme: "wealth" }];
  const readers = [
    { id: "ada", interests: ["wealth", "business"], difficulty: "foundational" },
    { id: "bea", interests: ["philosophy", "power"], difficulty: "advanced" },
  ];
  const choices = readers.map(() => pick("2026-12-17", history, pool));
  assert.deepEqual(choices[0], choices[1]);
  assert.equal(choices[0].angleId, "default");
  assert.notEqual(pool.find((thought) => thought.id === choices[0].thoughtId)?.theme, "wealth");
});

test("the same date is stable, and a thought is not repeated inside the window", () => {
  const pool = candidates(16);
  const history: SharedHistory[] = [];
  const seen: string[] = [];
  for (let day = 0; day < 90; day += 1) {
    const localDate = shiftDate("2026-12-17", day);
    const first = pick(localDate, history, pool);
    const second = pick(localDate, history, pool);
    assert.deepEqual(first, second);
    for (const earlier of history) {
      if (daysBetween(earlier.localDate, localDate) <= 90) {
        assert.notEqual(earlier.thoughtId, first.thoughtId);
      }
    }
    const thought = pool.find((item) => item.id === first.thoughtId);
    assert.ok(thought);
    if (history.length > 0 && new Set(pool.map((item) => item.theme)).size > 1) {
      assert.notEqual(thought.theme, history[history.length - 1].theme);
    }
    history.push({ thoughtId: first.thoughtId, localDate, theme: thought.theme });
    seen.push(first.thoughtId);
  }
  assert.equal(new Set(seen).size, seen.length);
  assert.ok(new Set(history.map((item) => item.theme)).size >= 4);
});

test("an unverified line is skipped while the library has others", () => {
  const pool = candidates();
  pool[0] = { ...pool[0], verificationStatus: "ai_unverified" };
  const history: SharedHistory[] = [];
  for (let day = 0; day < 20; day += 1) {
    const localDate = shiftDate("2026-12-17", day);
    const choice = pick(localDate, history, pool);
    assert.notEqual(choice.thoughtId, pool[0].id);
    const thought = pool.find((item) => item.id === choice.thoughtId);
    assert.ok(thought);
    history.push({ thoughtId: choice.thoughtId, localDate, theme: thought.theme });
  }
});
