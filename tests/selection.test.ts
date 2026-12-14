import assert from "node:assert/strict";
import test from "node:test";
import { chooseAssignment, type ThoughtCandidate } from "../lib/selection";

const themes = ["business", "wealth", "power", "innovation", "psychology", "philosophy", "decision", "global"];

function candidates(): ThoughtCandidate[] {
  return themes.flatMap((theme, themeIndex) =>
    Array.from({ length: 8 }, (_, index) => ({
      id: `${theme}-${index}`,
      slug: `${theme}-${index}`,
      theme,
      difficulty: index % 2 === 0 ? "intermediate" : "advanced",
      thinkerSlug: `thinker-${themeIndex}`,
      verificationStatus: "verified",
      angleIds: ["default", "other"],
    })),
  );
}

test("the same reader and date always receive the same thought", () => {
  const input = {
    userId: "victoria",
    localDate: "2026-12-14",
    candidates: candidates(),
    history: [],
    interests: ["wealth", "business"],
    difficulty: "intermediate",
    favouredThinkers: [],
  };
  const first = chooseAssignment(input);
  const second = chooseAssignment(input);
  assert.deepEqual(first, second);
});

test("recent thoughts are not repeated while the library still has others", () => {
  const pool = candidates();
  const history = pool.slice(0, 10).map((thought, index) => ({
    thoughtId: thought.id,
    angleId: "default",
    localDate: `2026-11-${String(index + 1).padStart(2, "0")}`,
    theme: thought.theme,
  }));
  const choice = chooseAssignment({
    userId: "victoria",
    localDate: "2026-12-14",
    candidates: pool,
    history,
    interests: [],
    difficulty: "intermediate",
    favouredThinkers: [],
    avoidDays: 45,
  });
  assert.ok(!history.some((item) => item.thoughtId === choice.thoughtId));
});

test("a run of days is not a single theme", () => {
  const pool = candidates();
  const seen = new Set<string>();
  const history: { thoughtId: string; angleId: string; localDate: string; theme: string }[] = [];
  for (let day = 1; day <= 16; day += 1) {
    const localDate = `2026-12-${String(day).padStart(2, "0")}`;
    const choice = chooseAssignment({
      userId: "victoria",
      localDate,
      candidates: pool,
      history,
      interests: ["wealth"],
      difficulty: "intermediate",
      favouredThinkers: [],
    });
    const thought = pool.find((item) => item.id === choice.thoughtId);
    assert.ok(thought);
    seen.add(thought.theme);
    history.push({ thoughtId: choice.thoughtId, angleId: choice.angleId, localDate, theme: thought.theme });
  }
  assert.ok(seen.size >= 4, `only saw ${[...seen].join(",")}`);
});
