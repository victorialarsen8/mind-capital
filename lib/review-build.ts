import { themeById } from "./themes";

export type ReviewThought = { date: string; slug: string; theme: string; subtopic: string; question: string; attribution: string };
export type ReviewJournal = { date: string; tags: string[]; excerpt: string; actions: string };
export type ReviewModel = { slug: string; name: string };
export type ReviewBook = { slug: string; title: string; authors: string };
export type ReviewThinker = { slug: string; name: string };

export type WeeklyReview = {
  kind: "weekly";
  periodKey: string;
  rangeLabel: string;
  thoughts: ReviewThought[];
  concepts: string[];
  journal: { included: false; note: string } | { included: true; entries: ReviewJournal[]; themes: string[] };
  recurringThemes: { theme: string; count: number }[];
  alternativePerspectives: string[];
  nextChallenge: { slug: string; title: string; prompt: string };
  recommendedBook: ReviewBook | null;
  recommendedThinker: ReviewThinker | null;
  note: string;
};

export type MonthlyReview = {
  kind: "monthly";
  periodKey: string;
  topics: { theme: string; count: number }[];
  models: ReviewModel[];
  reflectionPatterns: string[];
  openQuestions: string[];
  blindSpots: string[];
  lessons: string[];
  nextFocus: string;
  note: string;
};

function themeName(id: string) {
  return themeById(id)?.name ?? id;
}

function tally(thoughts: ReviewThought[]) {
  const map = new Map<string, number>();
  for (const thought of thoughts) map.set(thought.theme, (map.get(thought.theme) ?? 0) + 1);
  return Array.from(map.entries())
    .map(([theme, count]) => ({ theme, count }))
    .sort((a, b) => b.count - a.count);
}

export function buildWeeklyReview(input: {
  periodKey: string;
  start: string;
  end: string;
  thoughts: ReviewThought[];
  journal: ReviewJournal[] | null;
  book: ReviewBook | null;
  thinker: ReviewThinker | null;
  challenge: { slug: string; title: string; prompt: string };
}): WeeklyReview {
  const counts = tally(input.thoughts);
  const concepts = Array.from(new Set(input.thoughts.map((thought) => thought.subtopic)));
  const least = [...counts].sort((a, b) => a.count - b.count)[0];
  const alternatives = least
    ? [`The week leaned on ${themeName(counts[0]?.theme ?? least.theme)}. A contrasting pressure is ${themeName(least.theme)}: hold one decision against that lens before next week closes.`]
    : ["No thoughts were opened this week, so there is no pattern to contrast yet."];
  return {
    kind: "weekly",
    periodKey: input.periodKey,
    rangeLabel: `${input.start} to ${input.end}`,
    thoughts: input.thoughts,
    concepts,
    journal: input.journal
      ? {
          included: true,
          entries: input.journal,
          themes: Array.from(new Set(input.journal.flatMap((entry) => entry.tags))),
        }
      : {
          included: false,
          note: "Journal reflections are not included. You have not permitted reviews to read your journal. That choice stands until you change it in your profile.",
        },
    recurringThemes: counts.map((item) => ({ ...item, theme: themeName(item.theme) })),
    alternativePerspectives: alternatives,
    nextChallenge: input.challenge,
    recommendedBook: input.book,
    recommendedThinker: input.thinker,
    note: "This review describes what you opened and, only with permission, what you wrote. It is not a measure of intelligence, personality, or leadership ability.",
  };
}

export function buildMonthlyReview(input: {
  periodKey: string;
  thoughts: ReviewThought[];
  models: ReviewModel[];
  journal: ReviewJournal[] | null;
  actionLines: string[];
}): MonthlyReview {
  const counts = tally(input.thoughts);
  const allThemes = ["business", "wealth", "power", "innovation", "psychology", "philosophy", "decision", "global"];
  const seen = new Set(counts.map((item) => item.theme));
  const missing = allThemes.filter((theme) => !seen.has(theme));
  const top = counts[0];
  const blindSpots = [
    top
      ? `A tentative observation, not a diagnosis: ${themeName(top.theme)} showed up most often among the thoughts you opened. Frequency is a record of attention, not a trait.`
      : "There is not enough opened material this month to suggest a pattern.",
  ];
  if (missing.length) {
    blindSpots.push(
      `These themes did not appear in the thoughts you opened: ${missing.map(themeName).join(", ")}. Absence may be a season of work, a preference, or a blind spot. It is an observation about the archive, not a score.`,
    );
  }
  const patterns = input.journal
    ? [
        input.journal.length
          ? `You wrote ${input.journal.length} journal entr${input.journal.length === 1 ? "y" : "ies"} this month. Repeated tags: ${
              Array.from(new Set(input.journal.flatMap((entry) => entry.tags))).slice(0, 6).join(", ") || "none yet"
            }.`
          : "Journal permission is on, and there were no entries this month.",
      ]
    : ["Reflection patterns from the journal are withheld because you have not permitted that reading."];
  const focus = missing[0] ?? counts[counts.length - 1]?.theme ?? "philosophy";
  return {
    kind: "monthly",
    periodKey: input.periodKey,
    topics: counts.map((item) => ({ theme: themeName(item.theme), count: item.count })),
    models: input.models,
    reflectionPatterns: patterns,
    openQuestions: input.thoughts.map((thought) => thought.question).slice(0, 8),
    blindSpots,
    lessons: input.actionLines.slice(0, 8),
    nextFocus: `Next month, give deliberate time to ${themeName(focus)}, including one view you do not already hold.`,
    note: "Nothing here claims to measure intelligence, personality, or potential. Blind spots are tentative observations about the distribution of what you chose to open.",
  };
}
