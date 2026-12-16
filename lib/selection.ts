import { daysBetween } from "./time";

export type ThoughtCandidate = {
  id: string;
  slug: string;
  theme: string;
  difficulty: string;
  thinkerSlug: string;
  verificationStatus: string;
  angleIds: string[];
};

export type SharedHistory = {
  thoughtId: string;
  localDate: string;
  theme: string;
};

export type Choice = { thoughtId: string; angleId: string };

/**
 * One thought for a calendar date. The date and the dates already chosen
 * are the only inputs, so every member on that date receives the same card.
 * A thought used in the recent window is skipped while others remain, and
 * the theme changes from one day to the next.
 */
export function chooseSharedThought(options: {
  localDate: string;
  candidates: ThoughtCandidate[];
  history: SharedHistory[];
  avoidDays?: number;
}): Choice {
  const avoidDays = options.avoidDays ?? 90;
  const usable = options.candidates.filter((thought) => thought.verificationStatus !== "ai_unverified");
  if (usable.length === 0) throw new Error("The content library has no thoughts to assign.");

  const prior = options.history
    .filter((item) => item.localDate < options.localDate)
    .sort((a, b) => a.localDate.localeCompare(b.localDate));
  const recent = new Set(
    prior.filter((item) => daysBetween(item.localDate, options.localDate) <= avoidDays).map((item) => item.thoughtId),
  );
  const lastTheme = prior.length ? prior[prior.length - 1].theme : "";
  const themes = [...new Set(usable.map((thought) => thought.theme))].sort();
  const epoch = daysBetween("2020-01-01", options.localDate);
  let start = ((epoch % themes.length) + themes.length) % themes.length;
  if (themes.length > 1 && themes[start] === lastTheme) start = (start + 1) % themes.length;

  const pickFrom = (pool: ThoughtCandidate[], skipLastTheme: boolean) => {
    for (let step = 0; step < themes.length; step += 1) {
      const theme = themes[(start + step) % themes.length];
      if (skipLastTheme && theme === lastTheme && themes.length > 1) continue;
      const inTheme = pool
        .filter((thought) => thought.theme === theme)
        .sort((a, b) => a.slug.localeCompare(b.slug));
      if (inTheme[0]) return inTheme[0];
    }
    return null;
  };

  const fresh = usable.filter((thought) => !recent.has(thought.id));
  const chosen =
    (fresh.length ? pickFrom(fresh, true) : null) ??
    pickFrom(fresh.length ? fresh : usable, false) ??
    usable.slice().sort((a, b) => a.slug.localeCompare(b.slug))[0];
  return { thoughtId: chosen.id, angleId: "default" };
}
