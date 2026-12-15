import assert from "node:assert/strict";
import test from "node:test";
import { THEMES } from "../lib/themes";
import { elsewhere, matchesQuery } from "../lib/library-search";

test("a shelf search matches name, description, and tags without case", () => {
  const business = THEMES.find((theme) => theme.id === "business");
  assert.ok(business);
  assert.equal(matchesQuery([business.name, business.blurb, business.subtopics], "business"), true);
  assert.equal(matchesQuery([business.name, business.blurb, business.subtopics], "BUSINESS"), true);
  assert.equal(matchesQuery([business.name, business.blurb, business.subtopics], "positioning"), true);
  assert.equal(matchesQuery([business.name, business.blurb, business.subtopics], "stoicism"), false);
  const shown = THEMES.filter((theme) => matchesQuery([theme.name, theme.blurb, theme.subtopics], "business"));
  assert.deepEqual(shown.map((theme) => theme.id), ["business"]);
  assert.equal(matchesQuery([business.name], "   "), true);
});

test("other shelves are offered only when they have a match", () => {
  const links = elsewhere("themes", { themes: 1, thinkers: 2, models: 0, books: 1 }, "business");
  assert.deepEqual(links.map((link) => link.label), ["Thinkers", "Books"]);
  assert.equal(links[0]?.href, "/thinkers?q=business");
  assert.equal(elsewhere("themes", { thinkers: 3 }, "").length, 0);
});
