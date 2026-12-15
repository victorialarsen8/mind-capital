import assert from "node:assert/strict";
import test from "node:test";
import { loadLibrary } from "../lib/content-load";
import { messageWordCount } from "../lib/words";

const REQUIRED_MODELS = [
  "first-principles",
  "second-order-thinking",
  "inversion",
  "opportunity-cost",
  "pareto",
  "circle-of-competence",
  "margin-of-safety",
  "occams-razor",
  "hanlons-razor",
  "game-theory",
  "systems-thinking",
  "compounding",
  "asymmetric-risk",
  "optionality",
  "sunk-cost",
  "confirmation-bias",
  "survivorship-bias",
  "loss-aversion",
  "network-effects",
  "prisoners-dilemma",
  "lindy-effect",
  "antifragility",
  "feedback-loops",
  "eisenhower-matrix",
  "ooda-loop",
  "porters-five-forces",
  "cost-benefit",
];

test("curated library meets the launch targets", () => {
  const library = loadLibrary();
  assert.ok(library.thoughts.length >= 60, `thoughts ${library.thoughts.length}`);
  for (const thought of library.thoughts) {
    assert.ok(thought.plainWords?.meaning && thought.plainWords.example.startsWith("For example"), thought.slug);
  }
  for (const item of [...library.thinkers, ...library.models, ...library.books, ...library.contrasts, ...library.challenges]) {
    assert.ok(item.plainWords?.meaning && item.plainWords.example.startsWith("For example"), item.slug);
  }
  assert.ok(library.thinkers.length >= 100, `thinkers ${library.thinkers.length}`);
  assert.ok(library.books.length >= 100, `books ${library.books.length}`);
  assert.ok(library.models.length >= 60, `models ${library.models.length}`);
  assert.ok(library.contrasts.length >= 60, `contrasts ${library.contrasts.length}`);
  assert.ok(library.challenges.length >= 60, `challenges ${library.challenges.length}`);
  assert.ok(library.challenges.some((item) => item.kind === "case"));
  assert.ok(library.challenges.some((item) => item.kind === "reflection"));
  const themes = new Set(library.thoughts.map((thought) => thought.theme));
  assert.equal(themes.size, 8);
  const slugs = new Set(library.models.map((model) => model.slug));
  for (const slug of REQUIRED_MODELS) assert.ok(slugs.has(slug), slug);
});

test("daily messages stay under 100 words and direct quotes are sourced", () => {
  const library = loadLibrary();
  for (const thought of library.thoughts) {
    const count = messageWordCount(thought.text, thought.perspective, thought.question);
    assert.ok(count <= 100, `${thought.slug} is ${count} words`);
    for (const angle of thought.angles) {
      const angleCount = messageWordCount(thought.text, angle.perspective, angle.question);
      assert.ok(angleCount <= 100, `${thought.slug}/${angle.id} is ${angleCount} words`);
    }
    assert.ok(thought.goDeeper.sources.length >= 1, thought.slug);
    if (thought.quoteType === "direct") {
      assert.ok(thought.attribution, thought.slug);
      assert.ok(thought.sourceDetail, thought.slug);
      assert.notEqual(thought.certainty, "uncertain", thought.slug);
      assert.notEqual(thought.certainty, "not_applicable", thought.slug);
    }
  }
});
