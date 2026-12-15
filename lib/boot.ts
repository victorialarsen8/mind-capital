import { loadLibrary } from "./content-load";
import { contentCounts, syncPlainWords, upsertBooks, upsertChallenges, upsertContrasts, upsertModels, upsertThinkers, upsertThoughts } from "./store";
import { dispatchNotifications } from "./dispatch";
import { ensureReady } from "./db";

let schedulerStarted = false;
let libraryReady: Promise<void> | null = null;

export async function importLibrary() {
  const library = loadLibrary();
  await upsertThinkers(library.thinkers);
  await upsertThoughts(library.thoughts);
  await upsertModels(library.models);
  await upsertBooks(library.books);
  await upsertContrasts(library.contrasts);
  await upsertChallenges(library.challenges);
  return contentCounts();
}

export function ensureLibrary() {
  if (!libraryReady) {
    libraryReady = (async () => {
      await ensureReady();
      const counts = await contentCounts();
      if (counts.thoughts > 0) {
        await syncPlainWords(loadLibrary());
        return;
      }
      await importLibrary();
    })().catch((error) => {
      libraryReady = null;
      throw error;
    });
  }
  return libraryReady;
}

export async function boot() {
  if (process.env.NEXT_PHASE === "phase-production-build") return;
  try {
    await ensureLibrary();
  } catch (error) {
    console.error("Content library did not import.", error);
  }
  if (schedulerStarted || process.env.SCHEDULER_ENABLED === "false") return;
  schedulerStarted = true;
  const tick = () => {
    dispatchNotifications("minute").catch((error) => {
      console.error("Daily scheduler failed.", error);
    });
  };
  setTimeout(tick, 8_000);
  setInterval(tick, 60_000);
}
