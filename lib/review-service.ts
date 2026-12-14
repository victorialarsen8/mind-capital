import { buildMonthlyReview, buildWeeklyReview } from "./review-build";
import {
  getThought,
  listAssignments,
  listBooks,
  listChallenges,
  listJournal,
  listModelResponses,
  listModels,
  listThinkers,
  saveReview,
  type UserRecord,
} from "./store";
import { isoWeekKey, monthBounds, monthKey, weekBounds, zonedClock } from "./time";

async function thoughtsBetween(userId: string, start: string, end: string) {
  const assignments = (await listAssignments(userId)).filter((item) => item.localDate >= start && item.localDate <= end);
  const thoughts = [];
  for (const assignment of assignments) {
    const thought = await getThought(assignment.thoughtId);
    if (!thought) continue;
    thoughts.push({
      date: assignment.localDate,
      slug: thought.slug,
      theme: thought.theme,
      subtopic: thought.subtopic,
      question: thought.question,
      attribution: thought.attribution,
    });
  }
  return thoughts;
}

export async function writeWeeklyReview(user: UserRecord, periodKey = isoWeekKey(zonedClock(user.timezone).localDate)) {
  const bounds = weekBounds(periodKey);
  if (!bounds) throw new Error("That week key is not valid.");
  const thoughts = await thoughtsBetween(user.id, bounds.start, bounds.end);
  const journal = user.profile.allowJournalInReviews
    ? (await listJournal(user.id))
        .filter((entry) => entry.localDate >= bounds.start && entry.localDate <= bounds.end)
        .map((entry) => ({
          date: entry.localDate,
          tags: entry.tags,
          excerpt: (entry.questionResponse || entry.observations).slice(0, 400),
          actions: entry.actionPoints.slice(0, 240),
        }))
    : null;
  const books = await listBooks();
  const thinkers = await listThinkers();
  const challenges = await listChallenges();
  const unfamiliar = thinkers.find((thinker) => !user.profile.favouriteThinkers.includes(thinker.slug)) ?? thinkers[0];
  const missingTheme = ["philosophy", "global", "psychology", "decision", "power", "innovation", "wealth", "business"].find(
    (theme) => !thoughts.some((thought) => thought.theme === theme),
  );
  const book = books.find((item) => missingTheme && item.domains.some((domain) => domain.toLowerCase().includes(missingTheme.slice(0, 4)))) ?? books[0];
  const index = Math.abs(periodKey.split("").reduce((sum, char) => sum + char.charCodeAt(0), 0));
  const challenge = challenges[index % Math.max(challenges.length, 1)];
  const content = buildWeeklyReview({
    periodKey,
    start: bounds.start,
    end: bounds.end,
    thoughts,
    journal,
    book: book ? { slug: book.slug, title: book.title, authors: book.authors } : null,
    thinker: unfamiliar ? { slug: unfamiliar.slug, name: unfamiliar.name } : null,
    challenge: challenge
      ? { slug: challenge.slug, title: challenge.title, prompt: challenge.prompt }
      : { slug: "", title: "No challenge is loaded", prompt: "Import the content library from the editor desk." },
  });
  await saveReview(user.id, "weekly", periodKey, content, user.profile.allowJournalInReviews);
  return periodKey;
}

export async function writeMonthlyReview(user: UserRecord, periodKey = monthKey(zonedClock(user.timezone).localDate)) {
  const bounds = monthBounds(periodKey);
  const thoughts = await thoughtsBetween(user.id, bounds.start, bounds.end);
  const permitted = user.profile.allowJournalInReviews ? await listJournal(user.id) : null;
  const inMonth = permitted?.filter((entry) => entry.localDate >= bounds.start && entry.localDate <= bounds.end) ?? null;
  const responses = await listModelResponses(user.id);
  const models = await listModels();
  const learned = models.filter((model) => responses.some((item) => item.modelId === model.id)).map((model) => ({ slug: model.slug, name: model.name }));
  const content = buildMonthlyReview({
    periodKey,
    thoughts,
    models: learned,
    journal: inMonth
      ? inMonth.map((entry) => ({
          date: entry.localDate,
          tags: entry.tags,
          excerpt: entry.observations.slice(0, 400),
          actions: entry.actionPoints,
        }))
      : null,
    actionLines: inMonth
      ? inMonth.map((entry) => entry.actionPoints).filter(Boolean)
      : ["Action points stay in your journal until you permit reviews to read them."],
  });
  await saveReview(user.id, "monthly", periodKey, content, user.profile.allowJournalInReviews);
  return periodKey;
}
