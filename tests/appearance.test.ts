import assert from "node:assert/strict";
import test from "node:test";
import { appearanceById, loadAppearance } from "../lib/appearance";
import { defaultProfile, parseProfile } from "../lib/profile";

const REQUIRED = [
  "private-invitation",
  "greek-classical",
  "grove",
  "clouds",
  "midnight-library",
  "ivory-minimal",
  "sage",
  "navy-gold",
  "terracotta",
  "slate",
];

test("appearance themes are data and the launch set is present", () => {
  const themes = loadAppearance();
  for (const id of REQUIRED) {
    const theme = themes.find((item) => item.id === id);
    assert.ok(theme, id);
    assert.ok(theme.light.cardFront);
    assert.ok(theme.dark.cardFront);
  }
  assert.equal(appearanceById("missing-theme").id, "private-invitation");
  assert.equal(themes.find((item) => item.id === "greek-classical")?.ornament, "greek-key");
  assert.equal(themes.find((item) => item.id === "grove")?.artwork, "/appearance/grove.svg");
  assert.equal(themes.find((item) => item.id === "ivory-minimal")?.ornament, "none");
});

test("a profile remembers the card and how the day arrives", () => {
  const fresh = defaultProfile();
  assert.equal(fresh.cardTheme, "private-invitation");
  assert.equal(fresh.deliveryChoice, "notification");
  const saved = parseProfile({ cardTheme: "grove", deliveryChoice: "both" });
  assert.equal(saved.cardTheme, "grove");
  assert.equal(saved.deliveryChoice, "both");
});
