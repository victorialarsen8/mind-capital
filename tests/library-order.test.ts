import assert from "node:assert/strict";
import test from "node:test";
import { arrangeLibrary, interestMatch } from "../lib/library-order";

test("interests bring a matching shelf forward without dropping the rest", () => {
  const themes = ["philosophy", "wealth", "power"];
  const ordered = arrangeLibrary(themes, (theme) => (theme === "wealth" ? 1 : 0));
  assert.deepEqual(ordered, ["wealth", "philosophy", "power"]);
  assert.equal(interestMatch(["business"], ["strategy", "power"]), true);
  assert.equal(interestMatch(["philosophy"], ["sociology"]), false);
  assert.equal(interestMatch([], ["strategy"]), false);
});
