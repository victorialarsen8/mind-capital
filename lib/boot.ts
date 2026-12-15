import { createHash } from "crypto";
import fs from "fs";
import path from "path";
import { loadLibrary, contentDir } from "./content-load";
import { contentCounts, upsertBooks, upsertChallenges, upsertContrasts, upsertModels, upsertThinkers, upsertThoughts } from "./store";
import { dispatchNotifications } from "./dispatch";
import { ensureReady, one, run } from "./db";

let schedulerStarted = false;
let libraryReady: Promise<void> | null = null;

const CONTENT_HASH_KEY = "content_hash";

export function hashContentFiles(dir = contentDir()) {
  const files: string[] = [];
  const walk = (folder: string) => {
    if (!fs.existsSync(folder)) return;
    for (const name of fs.readdirSync(folder).sort()) {
      const full = path.join(folder, name);
      if (fs.statSync(full).isDirectory()) walk(full);
      else if (name.endsWith(".json")) files.push(full);
    }
  };
  walk(dir);
  const hash = createHash("sha256");
  for (const file of files) {
    hash.update(path.relative(dir, file).replaceAll(path.sep, "/"));
    hash.update("\0");
    hash.update(fs.readFileSync(file));
    hash.update("\0");
  }
  return hash.digest("hex");
}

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

async function importIfContentChanged() {
  const hash = hashContentFiles();
  const stored = await one<{ value: string }>("SELECT value FROM app_meta WHERE key = ?", [CONTENT_HASH_KEY]);
  const counts = await contentCounts();
  if (counts.thoughts > 0 && stored?.value === hash) return;
  await importLibrary();
  await run(
    `INSERT INTO app_meta (key, value) VALUES (?, ?)
     ON CONFLICT(key) DO UPDATE SET value = excluded.value`,
    [CONTENT_HASH_KEY, hash],
  );
}

export function ensureLibrary() {
  if (!libraryReady) {
    libraryReady = (async () => {
      try {
        await ensureReady();
        await importIfContentChanged();
      } catch (error) {
        console.error("Content library did not import.", error);
      }
    })();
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
