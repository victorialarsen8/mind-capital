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
  "onyx",
  "emerald",
  "crimson",
  "sapphire",
  "aubergine",
  "diamond",
];

function contrast(a: string, b: string) {
  const channel = (hex: string) => {
    const value = Number.parseInt(hex, 16) / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  };
  const lum = (hex: string) => {
    const raw = hex.replace("#", "");
    return 0.2126 * channel(raw.slice(0, 2)) + 0.7152 * channel(raw.slice(2, 4)) + 0.0722 * channel(raw.slice(4, 6));
  };
  const [hi, lo] = [lum(a), lum(b)].sort((left, right) => right - left);
  return (hi + 0.05) / (lo + 0.05);
}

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
  assert.equal(themes.find((item) => item.id === "diamond")?.artwork, "/appearance/diamond.svg");
  for (const id of ["onyx", "emerald", "crimson", "sapphire", "aubergine", "diamond"]) {
    const theme = themes.find((item) => item.id === id);
    assert.ok(theme);
    for (const side of [theme.light, theme.dark]) {
      assert.ok(contrast(side.cardFront, side.cardFrontInk) >= 4.5, `${id} quote`);
      assert.ok(contrast(side.cardFront, side.cardFrontMuted) >= 4.5, `${id} small type`);
      assert.ok(contrast(side.cardBack, side.cardBackInk) >= 4.5, `${id} back`);
    }
  }
});

test("a profile remembers the card and how the day arrives", () => {
  const fresh = defaultProfile();
  assert.equal(fresh.cardTheme, "private-invitation");
  assert.equal(fresh.deliveryChoice, "notification");
  assert.equal(fresh.fontStyle, "classic");
  assert.equal(fresh.textSize, "standard");
  assert.equal(fresh.cardFinish, "gold");
  assert.equal(fresh.cardBackground, "default");
  const tuned = parseProfile({ fontStyle: "clean", textSize: "large", cardFinish: "none" });
  assert.equal(tuned.fontStyle, "clean");
  assert.equal(tuned.textSize, "large");
  assert.equal(tuned.cardFinish, "none");
  const saved = parseProfile({ cardTheme: "grove", deliveryChoice: "both" });
  assert.equal(saved.cardTheme, "grove");
  assert.equal(saved.deliveryChoice, "both");
});
