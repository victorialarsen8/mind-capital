import { matchesQuery, type ShelfId } from "./library-search";
import { listBooks, listChallenges, listContrasts, listModels, listThinkers } from "./store";
import { THEMES } from "./themes";

export async function shelfHitCounts(query: string): Promise<Record<ShelfId, number>> {
  const q = query.trim();
  if (!q) return { themes: 0, thinkers: 0, models: 0, books: 0, perspectives: 0, challenges: 0 };
  const [thinkers, models, books, contrasts, challenges] = await Promise.all([
    listThinkers(),
    listModels(),
    listBooks(),
    listContrasts(),
    listChallenges(),
  ]);
  return {
    themes: THEMES.filter((theme) => matchesQuery([theme.name, theme.blurb, theme.subtopics], q)).length,
    thinkers: thinkers.filter((item) => matchesQuery([item.name, item.epithet, item.bio, item.region, item.domains], q)).length,
    models: models.filter((item) => matchesQuery([item.name, item.meaning, item.whyItMatters, item.whenToUse, item.relatedSlugs], q)).length,
    books: books.filter((item) => matchesQuery([item.title, item.authors, item.summary, item.domains], q)).length,
    perspectives: contrasts.filter((item) => matchesQuery([item.title, item.prompt, item.sideATitle, item.sideBTitle], q)).length,
    challenges: challenges.filter((item) => matchesQuery([item.title, item.prompt, item.body, item.themes], q)).length,
  };
}
