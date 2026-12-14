import fs from "fs";
import path from "path";
import { z } from "zod";
import {
  bookSchema,
  challengeSchema,
  contrastSchema,
  formatZodError,
  modelSchema,
  thinkerSchema,
  thoughtSchema,
  type BookInput,
  type ChallengeInput,
  type ContrastInput,
  type ModelInput,
  type ThinkerInput,
  type ThoughtInput,
} from "./content-schema";

export type LibraryFile = {
  thoughts: ThoughtInput[];
  thinkers: ThinkerInput[];
  models: ModelInput[];
  books: BookInput[];
  contrasts: ContrastInput[];
  challenges: ChallengeInput[];
};

function readJson(filePath: string) {
  const raw = fs.readFileSync(filePath, "utf8");
  return JSON.parse(raw) as unknown;
}

function readArray<T>(filePath: string, schema: z.ZodType<T>, label: string): T[] {
  if (!fs.existsSync(filePath)) return [];
  const data = readJson(filePath);
  const parsed = z.array(schema).safeParse(data);
  if (!parsed.success) {
    throw new Error(`Content file ${label} failed validation.\n${formatZodError(parsed.error)}`);
  }
  return parsed.data;
}

function readCollection<T>(dir: string, fileName: string, schema: z.ZodType<T>): T[] {
  const items = readArray(path.join(dir, fileName), schema, fileName);
  const folder = path.join(dir, fileName.replace(".json", ""));
  if (fs.existsSync(folder)) {
    for (const name of fs.readdirSync(folder).filter((entry) => entry.endsWith(".json")).sort()) {
      items.push(...readArray(path.join(folder, name), schema, `${fileName}/${name}`));
    }
  }
  const parts = fs.existsSync(dir)
    ? fs.readdirSync(dir).filter((entry) => entry.startsWith(fileName.replace(".json", "-")) && entry.endsWith(".json")).sort()
    : [];
  for (const name of parts) items.push(...readArray(path.join(dir, name), schema, name));
  return items;
}

function readExtra(dir: string, library: LibraryFile) {
  if (!fs.existsSync(dir)) return;
  const files = fs.readdirSync(dir).filter((name) => name.endsWith(".json")).sort();
  for (const name of files) {
    const data = readJson(path.join(dir, name)) as { type?: string };
    const type = data.type;
    const item = { ...data };
    delete (item as { type?: string }).type;
    if (type === "thought") library.thoughts.push(thoughtSchema.parse(item));
    else if (type === "thinker") library.thinkers.push(thinkerSchema.parse(item));
    else if (type === "model") library.models.push(modelSchema.parse(item));
    else if (type === "book") library.books.push(bookSchema.parse(item));
    else if (type === "contrast") library.contrasts.push(contrastSchema.parse(item));
    else if (type === "challenge") library.challenges.push(challengeSchema.parse(item));
    else throw new Error(`content/extra/${name} needs a type of thought, thinker, model, book, contrast, or challenge.`);
  }
}

export function contentDir() {
  return path.join(process.cwd(), "content");
}

export function loadLibrary(dir = contentDir()): LibraryFile {
  const library: LibraryFile = {
    thoughts: readCollection(dir, "thoughts.json", thoughtSchema),
    thinkers: readCollection(dir, "thinkers.json", thinkerSchema),
    models: readCollection(dir, "models.json", modelSchema),
    books: readCollection(dir, "books.json", bookSchema),
    contrasts: readCollection(dir, "contrasts.json", contrastSchema),
    challenges: readCollection(dir, "challenges.json", challengeSchema),
  };
  readExtra(path.join(dir, "extra"), library);
  const slugs = new Set<string>();
  for (const thought of library.thoughts) {
    if (slugs.has(thought.slug)) throw new Error(`Duplicate thought slug: ${thought.slug}`);
    slugs.add(thought.slug);
  }
  return library;
}
