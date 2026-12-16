import { randomUUID } from "crypto";
import type { InValue } from "@libsql/client";
import { many, one, run } from "./db";
import { parseJson } from "./json";
import { roleForEmail } from "./config";
import { parseProfile, type Profile } from "./profile";
import { zonedClock } from "./time";
import type { BookInput, ChallengeInput, ContrastInput, ModelInput, ThinkerInput, ThoughtInput } from "./content-schema";

type Row = Record<string, unknown>;

function s(row: Row, key: string) {
  const value = row[key];
  return typeof value === "string" ? value : value == null ? "" : String(value);
}

function n(row: Row, key: string) {
  const value = row[key];
  return typeof value === "number" ? value : Number(value ?? 0);
}

function parsePlain(raw: string): { meaning: string; example: string } | undefined {
  if (!raw) return undefined;
  try {
    const data = JSON.parse(raw) as { meaning?: string; example?: string };
    if (!data.meaning || !data.example) return undefined;
    return { meaning: data.meaning, example: data.example };
  } catch {
    return undefined;
  }
}

function plainJson(value?: { meaning: string; example: string }) {
  return value ? JSON.stringify(value) : "";
}

export type UserRecord = {
  id: string;
  email: string;
  passwordHash: string;
  name: string;
  role: "member" | "admin";
  timezone: string;
  deliveryTime: string;
  onboardingComplete: boolean;
  profile: Profile;
  theme: "system" | "light" | "dark";
  createdAt: string;
  updatedAt: string;
  lastLoginAt: string;
  loginCount: number;
  lastActiveAt: string;
};

export function mapUser(row: Row): UserRecord {
  const theme = s(row, "theme");
  return {
    id: s(row, "id"),
    email: s(row, "email"),
    passwordHash: s(row, "password_hash"),
    name: s(row, "name"),
    role: s(row, "role") === "admin" ? "admin" : "member",
    timezone: s(row, "timezone") || "Asia/Dubai",
    deliveryTime: s(row, "delivery_time") || "08:00",
    onboardingComplete: n(row, "onboarding_complete") === 1,
    profile: parseProfile(s(row, "profile_json")),
    theme: theme === "light" || theme === "dark" ? theme : "system",
    createdAt: s(row, "created_at"),
    updatedAt: s(row, "updated_at"),
    lastLoginAt: s(row, "last_login_at"),
    loginCount: n(row, "login_count"),
    lastActiveAt: s(row, "last_active_at"),
  };
}

export async function findUserByEmail(email: string) {
  const row = await one<Row>("SELECT * FROM users WHERE email = ?", [email.toLowerCase()]);
  return row ? mapUser(row) : null;
}

export async function findUserById(id: string) {
  const row = await one<Row>("SELECT * FROM users WHERE id = ?", [id]);
  return row ? mapUser(row) : null;
}

export async function createUser(input: { email: string; passwordHash: string; name: string; role: "member" | "admin" }) {
  const now = new Date().toISOString();
  const id = randomUUID();
  await run(
    `INSERT INTO users (id, email, password_hash, name, role, timezone, delivery_time, onboarding_complete, profile_json, theme, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, 'Asia/Dubai', '08:00', 0, '{}', 'system', ?, ?)`,
    [id, input.email.toLowerCase(), input.passwordHash, input.name.trim(), input.role, now, now],
  );
  const user = await findUserById(id);
  if (!user) throw new Error("Account was created but could not be read back.");
  return user;
}

export async function updateUser(id: string, patch: Partial<{
  name: string;
  timezone: string;
  deliveryTime: string;
  onboardingComplete: boolean;
  profile: Profile;
  theme: string;
  role: string;
}>) {
  const current = await findUserById(id);
  if (!current) throw new Error("Account not found.");
  const now = new Date().toISOString();
  await run(
    `UPDATE users SET name = ?, timezone = ?, delivery_time = ?, onboarding_complete = ?, profile_json = ?, theme = ?, role = ?, updated_at = ? WHERE id = ?`,
    [
      patch.name ?? current.name,
      patch.timezone ?? current.timezone,
      patch.deliveryTime ?? current.deliveryTime,
      (patch.onboardingComplete ?? current.onboardingComplete) ? 1 : 0,
      JSON.stringify(patch.profile ?? current.profile),
      patch.theme ?? current.theme,
      patch.role ?? current.role,
      now,
      id,
    ],
  );
  const user = await findUserById(id);
  if (!user) throw new Error("Account not found after update.");
  return user;
}

export async function setPasswordHash(id: string, passwordHash: string) {
  await run("UPDATE users SET password_hash = ?, updated_at = ? WHERE id = ?", [passwordHash, new Date().toISOString(), id]);
}

export async function saveExpoPushToken(userId: string, token: string, platform: string) {
  await run(
    `INSERT INTO expo_push_tokens (id, user_id, token, platform, created_at) VALUES (?, ?, ?, ?, ?)
     ON CONFLICT(token) DO UPDATE SET user_id = excluded.user_id, platform = excluded.platform`,
    [randomUUID(), userId, token, platform, new Date().toISOString()],
  );
}

export async function listExpoPushTokens(userId: string) {
  const rows = await many<Row>("SELECT token, platform FROM expo_push_tokens WHERE user_id = ?", [userId]);
  return rows.map((row) => ({ token: s(row, "token"), platform: s(row, "platform") }));
}

export async function deleteExpoPushToken(userId: string, token: string) {
  await run("DELETE FROM expo_push_tokens WHERE user_id = ? AND token = ?", [userId, token]);
}

export async function deleteUser(id: string) {
  await run("DELETE FROM journal_fts WHERE user_id = ?", [id]);
  await run("DELETE FROM users WHERE id = ?", [id]);
}

export async function recordLoginFailure(email: string) {
  await run("INSERT INTO login_attempts (id, email, created_at) VALUES (?, ?, ?)", [
    randomUUID(),
    email.toLowerCase(),
    new Date().toISOString(),
  ]);
}

export async function recentLoginFailures(email: string) {
  const since = new Date(Date.now() - 15 * 60 * 1000).toISOString();
  const row = await one<Row>("SELECT COUNT(*) AS count FROM login_attempts WHERE email = ? AND created_at > ?", [
    email.toLowerCase(),
    since,
  ]);
  return n(row ?? {}, "count");
}

export async function clearLoginFailures(email: string) {
  await run("DELETE FROM login_attempts WHERE email = ?", [email.toLowerCase()]);
}

export async function insertSession(userId: string, tokenHash: string, expiresAt: string) {
  await run("INSERT INTO sessions (id, user_id, token_hash, expires_at, created_at) VALUES (?, ?, ?, ?, ?)", [
    randomUUID(),
    userId,
    tokenHash,
    expiresAt,
    new Date().toISOString(),
  ]);
}

export async function findUserBySession(tokenHash: string) {
  const row = await one<Row>(
    `SELECT users.* FROM sessions JOIN users ON users.id = sessions.user_id
     WHERE sessions.token_hash = ? AND sessions.expires_at > ?`,
    [tokenHash, new Date().toISOString()],
  );
  if (!row) return null;
  const user = await reconcileAdminRole(mapUser(row));
  await touchActivity(user);
  return user;
}

export async function reconcileAdminRole(user: UserRecord) {
  const role = roleForEmail(user.email);
  if (user.role === role) return user;
  return updateUser(user.id, { role });
}

export async function recordSignIn(userId: string) {
  const now = new Date().toISOString();
  const day = zonedClock("Asia/Dubai").localDate;
  await run("INSERT INTO sign_ins (id, user_id, created_at) VALUES (?, ?, ?)", [randomUUID(), userId, now]);
  await run(
    "UPDATE users SET last_login_at = ?, login_count = COALESCE(login_count, 0) + 1, last_active_at = ? WHERE id = ?",
    [now, now, userId],
  );
  await run("INSERT INTO activity_days (user_id, local_date) VALUES (?, ?) ON CONFLICT DO NOTHING", [userId, day]);
}

export async function touchActivity(user: UserRecord) {
  const now = Date.now();
  if (user.lastActiveAt && now - Date.parse(user.lastActiveAt) < 60 * 60 * 1000) return;
  const iso = new Date(now).toISOString();
  const day = zonedClock("Asia/Dubai").localDate;
  await run("UPDATE users SET last_active_at = ? WHERE id = ?", [iso, user.id]);
  await run("INSERT INTO activity_days (user_id, local_date) VALUES (?, ?) ON CONFLICT DO NOTHING", [user.id, day]);
  user.lastActiveAt = iso;
}

export async function deleteSession(tokenHash: string) {
  await run("DELETE FROM sessions WHERE token_hash = ?", [tokenHash]);
}

function searchBlob(parts: Array<string | string[]>) {
  return parts
    .flat()
    .join(" ")
    .toLowerCase();
}

export async function upsertThoughts(thoughts: ThoughtInput[], origin = "curated") {
  const now = new Date().toISOString();
  for (const thought of thoughts) {
    const id = thought.slug;
    await run(
      `INSERT INTO thoughts (
        id, slug, theme, subtopic, difficulty, quote_type, text, attribution, source_detail, certainty,
        perspective, question, angles, go_deeper, thinker_slug, related_models,         verification_status, origin, search_text, plain_words, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(slug) DO UPDATE SET
        theme = excluded.theme, subtopic = excluded.subtopic, difficulty = excluded.difficulty,
        quote_type = excluded.quote_type, text = excluded.text, attribution = excluded.attribution,
        source_detail = excluded.source_detail, certainty = excluded.certainty, perspective = excluded.perspective,
        question = excluded.question, angles = excluded.angles, go_deeper = excluded.go_deeper,
        thinker_slug = excluded.thinker_slug, related_models = excluded.related_models,
        verification_status = excluded.verification_status, origin = excluded.origin, search_text = excluded.search_text,
        plain_words = excluded.plain_words`,
      [
        id,
        thought.slug,
        thought.theme,
        thought.subtopic,
        thought.difficulty,
        thought.quoteType,
        thought.text,
        thought.attribution,
        thought.sourceDetail,
        thought.certainty,
        thought.perspective,
        thought.question,
        JSON.stringify(thought.angles),
        JSON.stringify(thought.goDeeper),
        thought.thinkerSlug,
        JSON.stringify(thought.relatedModels),
        thought.verificationStatus,
        origin,
        searchBlob([thought.text, thought.perspective, thought.question, thought.attribution, thought.subtopic, thought.theme]),
        plainJson(thought.plainWords),
        now,
      ],
    );
  }
}

export async function upsertThinkers(thinkers: ThinkerInput[]) {
  for (const thinker of thinkers) {
    await run(
      `INSERT INTO thinkers (
        id, slug, name, epithet, era, region, domains, bio, background, principles, achievements, failures,
        contributions, quotations, books, criticism, modern_lessons, sources, search_text, plain_words
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(slug) DO UPDATE SET
        name = excluded.name, epithet = excluded.epithet, era = excluded.era, region = excluded.region,
        domains = excluded.domains, bio = excluded.bio, background = excluded.background, principles = excluded.principles,
        achievements = excluded.achievements, failures = excluded.failures, contributions = excluded.contributions,
        quotations = excluded.quotations, books = excluded.books, criticism = excluded.criticism,
        modern_lessons = excluded.modern_lessons, sources = excluded.sources, search_text = excluded.search_text,
        plain_words = excluded.plain_words`,
      [
        thinker.slug,
        thinker.slug,
        thinker.name,
        thinker.epithet,
        thinker.era,
        thinker.region,
        JSON.stringify(thinker.domains),
        thinker.bio,
        thinker.background,
        JSON.stringify(thinker.principles),
        JSON.stringify(thinker.achievements),
        JSON.stringify(thinker.failures),
        thinker.contributions,
        JSON.stringify(thinker.quotations),
        JSON.stringify(thinker.books),
        thinker.criticism,
        thinker.modernLessons,
        JSON.stringify(thinker.sources),
        searchBlob([thinker.name, thinker.epithet, thinker.bio, thinker.domains, thinker.region]),
        plainJson(thinker.plainWords),
      ],
    );
  }
}

export async function upsertModels(models: ModelInput[]) {
  for (const model of models) {
    await run(
      `INSERT INTO models (
        id, slug, name, meaning, why_it_matters, when_to_use, when_misleading, business_example, personal_example,
        exercise_prompt, exercise_steps, sources, related_slugs, search_text, plain_words
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(slug) DO UPDATE SET
        name = excluded.name, meaning = excluded.meaning, why_it_matters = excluded.why_it_matters,
        when_to_use = excluded.when_to_use, when_misleading = excluded.when_misleading,
        business_example = excluded.business_example, personal_example = excluded.personal_example,
        exercise_prompt = excluded.exercise_prompt, exercise_steps = excluded.exercise_steps,
        sources = excluded.sources, related_slugs = excluded.related_slugs, search_text = excluded.search_text,
        plain_words = excluded.plain_words`,
      [
        model.slug,
        model.slug,
        model.name,
        model.meaning,
        model.whyItMatters,
        model.whenToUse,
        model.whenMisleading,
        model.businessExample,
        model.personalExample,
        model.exercisePrompt,
        JSON.stringify(model.exerciseSteps),
        JSON.stringify(model.sources),
        JSON.stringify(model.relatedSlugs),
        searchBlob([model.name, model.meaning, model.whyItMatters]),
        plainJson(model.plainWords),
      ],
    );
  }
}

export async function upsertBooks(books: BookInput[]) {
  for (const book of books) {
    await run(
      `INSERT INTO books (
        id, slug, title, authors, year, publisher, publisher_url, domains, difficulty, summary, principles,
        applications, critiques, related_thinkers, related_models, sources, search_text, plain_words
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(slug) DO UPDATE SET
        title = excluded.title, authors = excluded.authors, year = excluded.year, publisher = excluded.publisher,
        publisher_url = excluded.publisher_url, domains = excluded.domains, difficulty = excluded.difficulty,
        summary = excluded.summary, principles = excluded.principles, applications = excluded.applications,
        critiques = excluded.critiques, related_thinkers = excluded.related_thinkers, related_models = excluded.related_models,
        sources = excluded.sources, search_text = excluded.search_text, plain_words = excluded.plain_words`,
      [
        book.slug,
        book.slug,
        book.title,
        book.authors,
        book.year,
        book.publisher,
        book.publisherUrl,
        JSON.stringify(book.domains),
        book.difficulty,
        book.summary,
        JSON.stringify(book.principles),
        JSON.stringify(book.applications),
        book.critiques,
        JSON.stringify(book.relatedThinkers),
        JSON.stringify(book.relatedModels),
        JSON.stringify(book.sources),
        searchBlob([book.title, book.authors, book.summary, book.domains]),
        plainJson(book.plainWords),
      ],
    );
  }
}

export async function upsertContrasts(contrasts: ContrastInput[]) {
  for (const item of contrasts) {
    await run(
      `INSERT INTO contrasts (
        id, slug, title, side_a_title, side_a_body, side_a_merits, side_a_limits, side_b_title, side_b_body,
        side_b_merits, side_b_limits, thinkers_a, thinkers_b, prompt, sources, plain_words
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(slug) DO UPDATE SET
        title = excluded.title, side_a_title = excluded.side_a_title, side_a_body = excluded.side_a_body,
        side_a_merits = excluded.side_a_merits, side_a_limits = excluded.side_a_limits,
        side_b_title = excluded.side_b_title, side_b_body = excluded.side_b_body,
        side_b_merits = excluded.side_b_merits, side_b_limits = excluded.side_b_limits,
        thinkers_a = excluded.thinkers_a, thinkers_b = excluded.thinkers_b, prompt = excluded.prompt, sources = excluded.sources,
        plain_words = excluded.plain_words`,
      [
        item.slug, item.slug, item.title, item.sideATitle, item.sideABody, item.sideAMerits, item.sideALimits,
        item.sideBTitle, item.sideBBody, item.sideBMerits, item.sideBLimits, JSON.stringify(item.thinkersA),
        JSON.stringify(item.thinkersB), item.prompt, JSON.stringify(item.sources), plainJson(item.plainWords),
      ],
    );
  }
}

export async function upsertChallenges(challenges: ChallengeInput[]) {
  for (const item of challenges) {
    await run(
      `INSERT INTO challenges (id, slug, cadence, kind, title, prompt, body, options_json, themes, plain_words)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
       ON CONFLICT(slug) DO UPDATE SET
        cadence = excluded.cadence, kind = excluded.kind, title = excluded.title, prompt = excluded.prompt,
        body = excluded.body, options_json = excluded.options_json, themes = excluded.themes, plain_words = excluded.plain_words`,
      [item.slug, item.slug, item.cadence, item.kind, item.title, item.prompt, item.body, JSON.stringify(item.options), JSON.stringify(item.themes), plainJson(item.plainWords)],
    );
  }
}

export type ThoughtRecord = ThoughtInput & { id: string; origin: string; createdAt: string };
export type ThinkerRecord = ThinkerInput & { id: string };
export type ModelRecord = ModelInput & { id: string };
export type BookRecord = BookInput & { id: string };
export type ContrastRecord = ContrastInput & { id: string };
export type ChallengeRecord = ChallengeInput & { id: string };

export function mapThought(row: Row): ThoughtRecord {
  return {
    id: s(row, "id"),
    slug: s(row, "slug"),
    theme: s(row, "theme") as ThoughtRecord["theme"],
    subtopic: s(row, "subtopic"),
    difficulty: s(row, "difficulty") as ThoughtRecord["difficulty"],
    quoteType: s(row, "quote_type") as ThoughtRecord["quoteType"],
    text: s(row, "text"),
    attribution: s(row, "attribution"),
    sourceDetail: s(row, "source_detail"),
    certainty: s(row, "certainty") as ThoughtRecord["certainty"],
    perspective: s(row, "perspective"),
    question: s(row, "question"),
    angles: parseJson(s(row, "angles"), []),
    goDeeper: parseJson(s(row, "go_deeper"), {
      origin: "", aboutThinker: "", theory: "", businessExample: "", personalExample: "", caseStudy: "",
      opposing: "", limitations: "", applications: [], readings: [], sources: [],
    }),
    thinkerSlug: s(row, "thinker_slug"),
    relatedModels: parseJson(s(row, "related_models"), []),
    verificationStatus: s(row, "verification_status") as ThoughtRecord["verificationStatus"],
    origin: s(row, "origin"),
    createdAt: s(row, "created_at"),
    plainWords: parsePlain(s(row, "plain_words")),
  };
}

export function mapThinker(row: Row): ThinkerRecord {
  return {
    id: s(row, "id"),
    slug: s(row, "slug"),
    name: s(row, "name"),
    epithet: s(row, "epithet"),
    era: s(row, "era"),
    region: s(row, "region"),
    domains: parseJson(s(row, "domains"), []),
    bio: s(row, "bio"),
    background: s(row, "background"),
    principles: parseJson(s(row, "principles"), []),
    achievements: parseJson(s(row, "achievements"), []),
    failures: parseJson(s(row, "failures"), []),
    contributions: s(row, "contributions"),
    quotations: parseJson(s(row, "quotations"), []),
    books: parseJson(s(row, "books"), []),
    criticism: s(row, "criticism"),
    modernLessons: s(row, "modern_lessons"),
    sources: parseJson(s(row, "sources"), []),
    plainWords: parsePlain(s(row, "plain_words")),
  };
}

export async function listThoughts(filter?: { theme?: string; q?: string }) {
  const clauses: string[] = [];
  const args: InValue[] = [];
  if (filter?.theme) {
    clauses.push("theme = ?");
    args.push(filter.theme);
  }
  if (filter?.q) {
    clauses.push("search_text LIKE ?");
    args.push(`%${filter.q.toLowerCase().replace(/[%_]/g, "")}%`);
  }
  const where = clauses.length ? `WHERE ${clauses.join(" AND ")}` : "";
  const rows = await many<Row>(`SELECT * FROM thoughts ${where} ORDER BY theme, slug`, args);
  return rows.map(mapThought);
}

export async function getThought(id: string) {
  const row = await one<Row>("SELECT * FROM thoughts WHERE id = ? OR slug = ?", [id, id]);
  return row ? mapThought(row) : null;
}

export async function listThinkers(q?: string) {
  const rows = q
    ? await many<Row>("SELECT * FROM thinkers WHERE search_text LIKE ? ORDER BY name", [`%${q.toLowerCase().replace(/[%_]/g, "")}%`])
    : await many<Row>("SELECT * FROM thinkers ORDER BY name");
  return rows.map(mapThinker);
}

export async function getThinker(slug: string) {
  const row = await one<Row>("SELECT * FROM thinkers WHERE slug = ? OR id = ?", [slug, slug]);
  return row ? mapThinker(row) : null;
}

function mapModel(row: Row): ModelRecord {
  return {
    id: s(row, "id"),
    slug: s(row, "slug"),
    name: s(row, "name"),
    meaning: s(row, "meaning"),
    whyItMatters: s(row, "why_it_matters"),
    whenToUse: s(row, "when_to_use"),
    whenMisleading: s(row, "when_misleading"),
    businessExample: s(row, "business_example"),
    personalExample: s(row, "personal_example"),
    exercisePrompt: s(row, "exercise_prompt"),
    exerciseSteps: parseJson(s(row, "exercise_steps"), []),
    sources: parseJson(s(row, "sources"), []),
    relatedSlugs: parseJson(s(row, "related_slugs"), []),
    plainWords: parsePlain(s(row, "plain_words")),
  };
}

export async function listModels(q?: string) {
  const rows = q
    ? await many<Row>("SELECT * FROM models WHERE search_text LIKE ? ORDER BY name", [`%${q.toLowerCase().replace(/[%_]/g, "")}%`])
    : await many<Row>("SELECT * FROM models ORDER BY name");
  return rows.map(mapModel);
}

export async function getModel(slug: string) {
  const row = await one<Row>("SELECT * FROM models WHERE slug = ? OR id = ?", [slug, slug]);
  return row ? mapModel(row) : null;
}

function mapBook(row: Row): BookRecord {
  return {
    id: s(row, "id"),
    slug: s(row, "slug"),
    title: s(row, "title"),
    authors: s(row, "authors"),
    year: s(row, "year"),
    publisher: s(row, "publisher"),
    publisherUrl: s(row, "publisher_url"),
    domains: parseJson(s(row, "domains"), []),
    difficulty: s(row, "difficulty") as BookRecord["difficulty"],
    summary: s(row, "summary"),
    principles: parseJson(s(row, "principles"), []),
    applications: parseJson(s(row, "applications"), []),
    critiques: s(row, "critiques"),
    relatedThinkers: parseJson(s(row, "related_thinkers"), []),
    relatedModels: parseJson(s(row, "related_models"), []),
    sources: parseJson(s(row, "sources"), []),
    plainWords: parsePlain(s(row, "plain_words")),
  };
}

export async function listBooks(q?: string) {
  const rows = q
    ? await many<Row>("SELECT * FROM books WHERE search_text LIKE ? ORDER BY title", [`%${q.toLowerCase().replace(/[%_]/g, "")}%`])
    : await many<Row>("SELECT * FROM books ORDER BY title");
  return rows.map(mapBook);
}

export async function getBook(slug: string) {
  const row = await one<Row>("SELECT * FROM books WHERE slug = ? OR id = ?", [slug, slug]);
  return row ? mapBook(row) : null;
}

function mapContrast(row: Row): ContrastRecord {
  return {
    id: s(row, "id"),
    slug: s(row, "slug"),
    title: s(row, "title"),
    sideATitle: s(row, "side_a_title"),
    sideABody: s(row, "side_a_body"),
    sideAMerits: s(row, "side_a_merits"),
    sideALimits: s(row, "side_a_limits"),
    sideBTitle: s(row, "side_b_title"),
    sideBBody: s(row, "side_b_body"),
    sideBMerits: s(row, "side_b_merits"),
    sideBLimits: s(row, "side_b_limits"),
    thinkersA: parseJson(s(row, "thinkers_a"), []),
    thinkersB: parseJson(s(row, "thinkers_b"), []),
    prompt: s(row, "prompt"),
    sources: parseJson(s(row, "sources"), []),
    plainWords: parsePlain(s(row, "plain_words")),
  };
}

export async function listContrasts() {
  const rows = await many<Row>("SELECT * FROM contrasts ORDER BY title");
  return rows.map(mapContrast);
}

export async function getContrast(slug: string) {
  const row = await one<Row>("SELECT * FROM contrasts WHERE slug = ? OR id = ?", [slug, slug]);
  return row ? mapContrast(row) : null;
}

function mapChallenge(row: Row): ChallengeRecord {
  return {
    id: s(row, "id"),
    slug: s(row, "slug"),
    cadence: s(row, "cadence") as ChallengeRecord["cadence"],
    kind: s(row, "kind") as ChallengeRecord["kind"],
    title: s(row, "title"),
    prompt: s(row, "prompt"),
    body: s(row, "body"),
    options: parseJson(s(row, "options_json"), []),
    themes: parseJson(s(row, "themes"), []),
    plainWords: parsePlain(s(row, "plain_words")),
  };
}

export async function listChallenges() {
  return (await many<Row>("SELECT * FROM challenges ORDER BY kind, title")).map(mapChallenge);
}

export async function getChallenge(slug: string) {
  const row = await one<Row>("SELECT * FROM challenges WHERE slug = ? OR id = ?", [slug, slug]);
  return row ? mapChallenge(row) : null;
}

export async function syncPlainWords(library: {
  thoughts: ThoughtInput[];
  thinkers: ThinkerInput[];
  models: ModelInput[];
  books: BookInput[];
  contrasts: ContrastInput[];
  challenges: ChallengeInput[];
}) {
  const sets = [
    ["thoughts", library.thoughts],
    ["thinkers", library.thinkers],
    ["models", library.models],
    ["books", library.books],
    ["contrasts", library.contrasts],
    ["challenges", library.challenges],
  ] as const;
  for (const [table, items] of sets) {
    for (const item of items) {
      if (!item.plainWords) continue;
      await run(`UPDATE ${table} SET plain_words = ? WHERE slug = ?`, [plainJson(item.plainWords), item.slug]);
    }
  }
}

export async function contentCounts() {
  const tables = ["thoughts", "thinkers", "models", "books", "contrasts", "challenges"] as const;
  const counts: Record<string, number> = {};
  for (const table of tables) {
    const row = await one<Row>(`SELECT COUNT(*) AS count FROM ${table}`);
    counts[table] = n(row ?? {}, "count");
  }
  return counts;
}

export type AssignmentRecord = { id: string; userId: string; localDate: string; thoughtId: string; angleId: string };

export async function listAssignments(userId: string) {
  const rows = await many<Row>("SELECT * FROM assignments WHERE user_id = ? ORDER BY local_date", [userId]);
  return rows.map((row) => ({
    id: s(row, "id"),
    userId: s(row, "user_id"),
    localDate: s(row, "local_date"),
    thoughtId: s(row, "thought_id"),
    angleId: s(row, "angle_id") || "default",
  }));
}

export async function getAssignment(userId: string, localDate: string) {
  const row = await one<Row>("SELECT * FROM assignments WHERE user_id = ? AND local_date = ?", [userId, localDate]);
  if (!row) return null;
  return {
    id: s(row, "id"),
    userId: s(row, "user_id"),
    localDate: s(row, "local_date"),
    thoughtId: s(row, "thought_id"),
    angleId: s(row, "angle_id") || "default",
  } satisfies AssignmentRecord;
}

export async function insertAssignment(userId: string, localDate: string, thoughtId: string, angleId: string) {
  try {
    await run(
      "INSERT INTO assignments (id, user_id, local_date, thought_id, angle_id, created_at) VALUES (?, ?, ?, ?, ?, ?)",
      [randomUUID(), userId, localDate, thoughtId, angleId, new Date().toISOString()],
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : "";
    if (!/UNIQUE/i.test(message)) throw error;
  }
  const saved = await getAssignment(userId, localDate);
  if (!saved) throw new Error("The daily assignment could not be saved.");
  return saved;
}

export type DailyThoughtRecord = { localDate: string; thoughtId: string; angleId: string; theme: string };

export async function listDailyThoughts() {
  const rows = await many<Row>(
    `SELECT daily_thoughts.local_date, daily_thoughts.thought_id, daily_thoughts.angle_id, thoughts.theme
     FROM daily_thoughts
     LEFT JOIN thoughts ON thoughts.id = daily_thoughts.thought_id
     ORDER BY daily_thoughts.local_date`,
  );
  return rows.map((row) => ({
    localDate: s(row, "local_date"),
    thoughtId: s(row, "thought_id"),
    angleId: s(row, "angle_id") || "default",
    theme: s(row, "theme"),
  }));
}

export async function getDailyThought(localDate: string) {
  const row = (await listDailyThoughts()).find((item) => item.localDate === localDate);
  return row ?? null;
}

export async function insertDailyThought(localDate: string, thoughtId: string, angleId: string) {
  await run(
    `INSERT INTO daily_thoughts (local_date, thought_id, angle_id, created_at) VALUES (?, ?, ?, ?)
     ON CONFLICT(local_date) DO NOTHING`,
    [localDate, thoughtId, angleId, new Date().toISOString()],
  );
  const saved = await getDailyThought(localDate);
  if (!saved) throw new Error("The day's thought could not be saved.");
  return saved;
}

export type JournalRecord = {
  id: string;
  userId: string;
  localDate: string;
  thoughtId: string;
  questionResponse: string;
  observations: string;
  applications: string;
  actionPoints: string;
  tags: string[];
  guided: Record<string, string>;
  hasVoice: boolean;
  voiceMime: string;
  createdAt: string;
  updatedAt: string;
};

function mapJournal(row: Row): JournalRecord {
  return {
    id: s(row, "id"),
    userId: s(row, "user_id"),
    localDate: s(row, "local_date"),
    thoughtId: s(row, "thought_id"),
    questionResponse: s(row, "question_response"),
    observations: s(row, "observations"),
    applications: s(row, "applications"),
    actionPoints: s(row, "action_points"),
    tags: parseJson(s(row, "tags"), []),
    guided: parseJson(s(row, "guided_json"), {}),
    hasVoice: Boolean(s(row, "voice_note")),
    voiceMime: s(row, "voice_mime"),
    createdAt: s(row, "created_at"),
    updatedAt: s(row, "updated_at"),
  };
}

function journalBody(entry: {
  questionResponse: string;
  observations: string;
  applications: string;
  actionPoints: string;
  tags: string[];
  guided: Record<string, string>;
}) {
  return [entry.questionResponse, entry.observations, entry.applications, entry.actionPoints, entry.tags.join(" "), ...Object.values(entry.guided)]
    .join("\n")
    .trim();
}

async function syncJournalFts(entry: JournalRecord) {
  await run("DELETE FROM journal_fts WHERE entry_id = ?", [entry.id]);
  const body = journalBody(entry);
  if (body) {
    await run("INSERT INTO journal_fts (body, entry_id, user_id) VALUES (?, ?, ?)", [body, entry.id, entry.userId]);
  }
}

export async function listJournal(userId: string) {
  const rows = await many<Row>("SELECT * FROM journal_entries WHERE user_id = ? ORDER BY updated_at DESC", [userId]);
  return rows.map(mapJournal);
}

export async function getJournal(userId: string, id: string) {
  const row = await one<Row>("SELECT * FROM journal_entries WHERE user_id = ? AND id = ?", [userId, id]);
  return row ? mapJournal(row) : null;
}

export async function searchJournal(userId: string, query: string) {
  const terms = query
    .trim()
    .split(/\s+/)
    .map((term) => term.replace(/["'*]/g, ""))
    .filter((term) => term.length > 1)
    .map((term) => `"${term}"*`);
  if (terms.length === 0) return listJournal(userId);
  const match = terms.join(" AND ");
  try {
    const rows = await many<Row>(
      `SELECT journal_entries.* FROM journal_fts
       JOIN journal_entries ON journal_entries.id = journal_fts.entry_id
       WHERE journal_fts.user_id = ? AND journal_fts MATCH ?
       ORDER BY journal_entries.updated_at DESC`,
      [userId, match],
    );
    return rows.map(mapJournal);
  } catch {
    const like = `%${query.toLowerCase().replace(/[%_]/g, "")}%`;
    const rows = await many<Row>(
      `SELECT * FROM journal_entries WHERE user_id = ? AND lower(question_response || observations || applications || action_points || tags) LIKE ? ORDER BY updated_at DESC`,
      [userId, like],
    );
    return rows.map(mapJournal);
  }
}

export async function saveJournal(input: {
  id?: string;
  userId: string;
  localDate: string;
  thoughtId: string;
  questionResponse: string;
  observations: string;
  applications: string;
  actionPoints: string;
  tags: string[];
  guided: Record<string, string>;
  voiceNote?: string | null;
  voiceMime?: string | null;
}) {
  const now = new Date().toISOString();
  const id = input.id || randomUUID();
  const existing = input.id ? await getJournal(input.userId, input.id) : null;
  if (input.id && !existing) throw new Error("That journal entry is not on this account.");
  if (existing) {
    let voiceNote: string | null = input.voiceNote ?? null;
    let voiceMime: string | null = input.voiceMime ?? null;
    if (input.voiceNote === undefined) {
      const current = await one<Row>("SELECT voice_note, voice_mime FROM journal_entries WHERE id = ?", [id]);
      voiceNote = current && typeof current.voice_note === "string" ? current.voice_note : null;
      voiceMime = current && typeof current.voice_mime === "string" ? current.voice_mime : null;
    }
    await run(
      `UPDATE journal_entries SET local_date = ?, thought_id = ?, question_response = ?, observations = ?, applications = ?,
       action_points = ?, tags = ?, guided_json = ?, voice_note = ?, voice_mime = ?, updated_at = ? WHERE id = ? AND user_id = ?`,
      [
        input.localDate,
        input.thoughtId,
        input.questionResponse,
        input.observations,
        input.applications,
        input.actionPoints,
        JSON.stringify(input.tags),
        JSON.stringify(input.guided),
        voiceNote,
        voiceMime,
        now,
        id,
        input.userId,
      ],
    );
  } else {
    await run(
      `INSERT INTO journal_entries (
        id, user_id, local_date, thought_id, question_response, observations, applications, action_points, tags, guided_json, voice_note, voice_mime, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        id, input.userId, input.localDate, input.thoughtId, input.questionResponse, input.observations, input.applications,
        input.actionPoints, JSON.stringify(input.tags), JSON.stringify(input.guided), input.voiceNote ?? null, input.voiceMime ?? null, now, now,
      ],
    );
  }
  const saved = await getJournal(input.userId, id);
  if (!saved) throw new Error("The journal entry could not be saved.");
  await syncJournalFts(saved);
  return saved;
}

export async function deleteJournal(userId: string, id: string) {
  await run("DELETE FROM journal_fts WHERE entry_id = ?", [id]);
  await run("DELETE FROM journal_entries WHERE user_id = ? AND id = ?", [userId, id]);
}

export async function getVoice(userId: string, id: string) {
  const row = await one<Row>("SELECT voice_note, voice_mime FROM journal_entries WHERE user_id = ? AND id = ?", [userId, id]);
  if (!row || !s(row, "voice_note")) return null;
  return { data: s(row, "voice_note"), mime: s(row, "voice_mime") || "audio/webm" };
}

export async function toggleBookmark(userId: string, contentType: string, contentId: string, collectionId?: string | null) {
  const existing = await one<Row>(
    "SELECT id FROM bookmarks WHERE user_id = ? AND content_type = ? AND content_id = ?",
    [userId, contentType, contentId],
  );
  if (existing) {
    await run("DELETE FROM bookmarks WHERE id = ?", [s(existing, "id")]);
    return false;
  }
  await run(
    "INSERT INTO bookmarks (id, user_id, content_type, content_id, collection_id, note, created_at) VALUES (?, ?, ?, ?, ?, '', ?)",
    [randomUUID(), userId, contentType, contentId, collectionId ?? null, new Date().toISOString()],
  );
  return true;
}

export async function listBookmarks(userId: string) {
  const rows = await many<Row>("SELECT * FROM bookmarks WHERE user_id = ? ORDER BY created_at DESC", [userId]);
  return rows.map((row) => ({
    id: s(row, "id"),
    contentType: s(row, "content_type"),
    contentId: s(row, "content_id"),
    collectionId: s(row, "collection_id"),
    note: s(row, "note"),
    createdAt: s(row, "created_at"),
  }));
}

export async function isBookmarked(userId: string, contentType: string, contentId: string) {
  const row = await one<Row>("SELECT id FROM bookmarks WHERE user_id = ? AND content_type = ? AND content_id = ?", [userId, contentType, contentId]);
  return Boolean(row);
}

export async function createCollection(userId: string, name: string) {
  const id = randomUUID();
  await run("INSERT INTO collections (id, user_id, name, created_at) VALUES (?, ?, ?, ?)", [id, userId, name.trim(), new Date().toISOString()]);
  return id;
}

export async function listCollections(userId: string) {
  const rows = await many<Row>("SELECT * FROM collections WHERE user_id = ? ORDER BY name", [userId]);
  return rows.map((row) => ({ id: s(row, "id"), name: s(row, "name") }));
}

export async function moveBookmark(userId: string, bookmarkId: string, collectionId: string | null) {
  await run("UPDATE bookmarks SET collection_id = ? WHERE id = ? AND user_id = ?", [collectionId, bookmarkId, userId]);
}

export async function followThinker(userId: string, thinkerId: string, follow: boolean) {
  if (follow) {
    await run("INSERT OR IGNORE INTO follows (user_id, thinker_id, created_at) VALUES (?, ?, ?)", [userId, thinkerId, new Date().toISOString()]);
  } else {
    await run("DELETE FROM follows WHERE user_id = ? AND thinker_id = ?", [userId, thinkerId]);
  }
}

export async function listFollows(userId: string) {
  const rows = await many<Row>("SELECT thinker_id FROM follows WHERE user_id = ?", [userId]);
  return rows.map((row) => s(row, "thinker_id"));
}

export async function setReadingStatus(userId: string, bookId: string, status: string, note = "") {
  await run(
    `INSERT INTO reading_progress (user_id, book_id, status, note, updated_at) VALUES (?, ?, ?, ?, ?)
     ON CONFLICT(user_id, book_id) DO UPDATE SET status = excluded.status, note = excluded.note, updated_at = excluded.updated_at`,
    [userId, bookId, status, note, new Date().toISOString()],
  );
}

export async function listReadingProgress(userId: string) {
  const rows = await many<Row>("SELECT * FROM reading_progress WHERE user_id = ?", [userId]);
  return rows.map((row) => ({ bookId: s(row, "book_id"), status: s(row, "status"), note: s(row, "note") }));
}

export async function createReadingList(userId: string, name: string) {
  const id = randomUUID();
  await run("INSERT INTO reading_lists (id, user_id, name, created_at) VALUES (?, ?, ?, ?)", [id, userId, name.trim(), new Date().toISOString()]);
  return id;
}

export async function addToReadingList(listId: string, bookId: string, userId: string) {
  const list = await one<Row>("SELECT id FROM reading_lists WHERE id = ? AND user_id = ?", [listId, userId]);
  if (!list) throw new Error("That reading list is not on this account.");
  const count = await one<Row>("SELECT COUNT(*) AS count FROM reading_list_items WHERE list_id = ?", [listId]);
  await run("INSERT OR IGNORE INTO reading_list_items (list_id, book_id, position) VALUES (?, ?, ?)", [listId, bookId, n(count ?? {}, "count")]);
}

export async function listReadingLists(userId: string) {
  const lists = await many<Row>("SELECT * FROM reading_lists WHERE user_id = ? ORDER BY created_at", [userId]);
  const items = await many<Row>(
    `SELECT reading_list_items.* FROM reading_list_items
     JOIN reading_lists ON reading_lists.id = reading_list_items.list_id
     WHERE reading_lists.user_id = ? ORDER BY position`,
    [userId],
  );
  return lists.map((list) => ({
    id: s(list, "id"),
    name: s(list, "name"),
    bookIds: items.filter((item) => s(item, "list_id") === s(list, "id")).map((item) => s(item, "book_id")),
  }));
}

export async function saveModelResponse(userId: string, modelId: string, response: string) {
  await run(
    `INSERT INTO model_responses (user_id, model_id, response, updated_at) VALUES (?, ?, ?, ?)
     ON CONFLICT(user_id, model_id) DO UPDATE SET response = excluded.response, updated_at = excluded.updated_at`,
    [userId, modelId, response, new Date().toISOString()],
  );
}

export async function getModelResponse(userId: string, modelId: string) {
  const row = await one<Row>("SELECT response FROM model_responses WHERE user_id = ? AND model_id = ?", [userId, modelId]);
  return row ? s(row, "response") : "";
}

export async function listModelResponses(userId: string) {
  const rows = await many<Row>("SELECT model_id, response, updated_at FROM model_responses WHERE user_id = ?", [userId]);
  return rows.map((row) => ({ modelId: s(row, "model_id"), response: s(row, "response"), updatedAt: s(row, "updated_at") }));
}

export async function saveConclusion(userId: string, contrastId: string, conclusion: string) {
  await run(
    `INSERT INTO contrast_conclusions (user_id, contrast_id, conclusion, updated_at) VALUES (?, ?, ?, ?)
     ON CONFLICT(user_id, contrast_id) DO UPDATE SET conclusion = excluded.conclusion, updated_at = excluded.updated_at`,
    [userId, contrastId, conclusion, new Date().toISOString()],
  );
}

export async function getConclusion(userId: string, contrastId: string) {
  const row = await one<Row>("SELECT conclusion FROM contrast_conclusions WHERE user_id = ? AND contrast_id = ?", [userId, contrastId]);
  return row ? s(row, "conclusion") : "";
}

export async function saveChallengeResponse(input: {
  userId: string;
  challengeId: string;
  localDate: string;
  choiceId: string;
  reflection: string;
  revealed: boolean;
  id?: string;
}) {
  const now = new Date().toISOString();
  if (input.id) {
    await run(
      `UPDATE challenge_responses SET choice_id = ?, reflection = ?, revealed = ?, updated_at = ? WHERE id = ? AND user_id = ?`,
      [input.choiceId, input.reflection, input.revealed ? 1 : 0, now, input.id, input.userId],
    );
    return input.id;
  }
  const id = randomUUID();
  await run(
    `INSERT INTO challenge_responses (id, user_id, challenge_id, local_date, choice_id, reflection, revealed, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [id, input.userId, input.challengeId, input.localDate, input.choiceId, input.reflection, input.revealed ? 1 : 0, now, now],
  );
  return id;
}

export async function latestChallengeResponse(userId: string, challengeId: string) {
  const row = await one<Row>(
    "SELECT * FROM challenge_responses WHERE user_id = ? AND challenge_id = ? ORDER BY updated_at DESC LIMIT 1",
    [userId, challengeId],
  );
  if (!row) return null;
  return {
    id: s(row, "id"),
    choiceId: s(row, "choice_id"),
    reflection: s(row, "reflection"),
    revealed: n(row, "revealed") === 1,
    localDate: s(row, "local_date"),
  };
}

export async function saveReview(userId: string, period: string, periodKey: string, content: unknown, includeJournal: boolean) {
  const now = new Date().toISOString();
  await run(
    `INSERT INTO reviews (id, user_id, period, period_key, content_json, include_journal, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?)
     ON CONFLICT(user_id, period, period_key) DO UPDATE SET
       content_json = excluded.content_json, include_journal = excluded.include_journal, created_at = excluded.created_at`,
    [randomUUID(), userId, period, periodKey, JSON.stringify(content), includeJournal ? 1 : 0, now],
  );
}

export async function getReview(userId: string, period: string, periodKey: string) {
  const row = await one<Row>("SELECT * FROM reviews WHERE user_id = ? AND period = ? AND period_key = ?", [userId, period, periodKey]);
  if (!row) return null;
  return { content: parseJson(s(row, "content_json"), {}), includeJournal: n(row, "include_journal") === 1, createdAt: s(row, "created_at") };
}

export async function listReviews(userId: string) {
  const rows = await many<Row>("SELECT period, period_key, created_at, include_journal FROM reviews WHERE user_id = ? ORDER BY period_key DESC", [userId]);
  return rows.map((row) => ({
    period: s(row, "period"),
    periodKey: s(row, "period_key"),
    createdAt: s(row, "created_at"),
    includeJournal: n(row, "include_journal") === 1,
  }));
}

export async function insertNotification(input: {
  userId: string;
  kind: string;
  title: string;
  body: string;
  href: string;
  dedupeKey: string;
  delivery: unknown;
}) {
  try {
    await run(
      `INSERT INTO notifications (id, user_id, kind, title, body, href, dedupe_key, delivery_json, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [randomUUID(), input.userId, input.kind, input.title, input.body, input.href, input.dedupeKey, JSON.stringify(input.delivery), new Date().toISOString()],
    );
    return true;
  } catch (error) {
    const message = error instanceof Error ? error.message : "";
    if (/UNIQUE/i.test(message)) return false;
    throw error;
  }
}

export async function listNotifications(userId: string) {
  const rows = await many<Row>("SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC LIMIT 80", [userId]);
  return rows.map((row) => ({
    id: s(row, "id"),
    kind: s(row, "kind"),
    title: s(row, "title"),
    body: s(row, "body"),
    href: s(row, "href"),
    readAt: s(row, "read_at"),
    createdAt: s(row, "created_at"),
    delivery: parseJson(s(row, "delivery_json"), {}),
  }));
}

export async function unreadCount(userId: string) {
  const row = await one<Row>("SELECT COUNT(*) AS count FROM notifications WHERE user_id = ? AND read_at IS NULL", [userId]);
  return n(row ?? {}, "count");
}

export async function markNotificationRead(userId: string, id: string) {
  await run("UPDATE notifications SET read_at = ? WHERE user_id = ? AND id = ? AND read_at IS NULL", [new Date().toISOString(), userId, id]);
}

export async function markAllRead(userId: string) {
  await run("UPDATE notifications SET read_at = ? WHERE user_id = ? AND read_at IS NULL", [new Date().toISOString(), userId]);
}

export async function savePushSubscription(userId: string, sub: { endpoint: string; p256dh: string; auth: string }) {
  await run(
    `INSERT INTO push_subscriptions (id, user_id, endpoint, p256dh, auth, created_at) VALUES (?, ?, ?, ?, ?, ?)
     ON CONFLICT(endpoint) DO UPDATE SET user_id = excluded.user_id, p256dh = excluded.p256dh, auth = excluded.auth`,
    [randomUUID(), userId, sub.endpoint, sub.p256dh, sub.auth, new Date().toISOString()],
  );
}

export async function listPushSubscriptions(userId: string) {
  const rows = await many<Row>("SELECT endpoint, p256dh, auth FROM push_subscriptions WHERE user_id = ?", [userId]);
  return rows.map((row) => ({ endpoint: s(row, "endpoint"), keys: { p256dh: s(row, "p256dh"), auth: s(row, "auth") } }));
}

export async function deletePushSubscription(endpoint: string, userId?: string) {
  if (userId) {
    await run("DELETE FROM push_subscriptions WHERE endpoint = ? AND user_id = ?", [endpoint, userId]);
    return;
  }
  await run("DELETE FROM push_subscriptions WHERE endpoint = ?", [endpoint]);
}

export async function createThread(input: { userId: string; thoughtId: string; mode: string; retain: boolean; title: string }) {
  const now = new Date().toISOString();
  const id = randomUUID();
  await run(
    `INSERT INTO mentor_threads (id, user_id, thought_id, mode, retain_context, title, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [id, input.userId, input.thoughtId, input.mode, input.retain ? 1 : 0, input.title, now, now],
  );
  return id;
}

export async function getThread(userId: string, id: string) {
  const row = await one<Row>("SELECT * FROM mentor_threads WHERE user_id = ? AND id = ?", [userId, id]);
  if (!row) return null;
  return {
    id: s(row, "id"),
    thoughtId: s(row, "thought_id"),
    mode: s(row, "mode"),
    retain: n(row, "retain_context") === 1,
    title: s(row, "title"),
    updatedAt: s(row, "updated_at"),
  };
}

export async function listThreads(userId: string) {
  const rows = await many<Row>("SELECT * FROM mentor_threads WHERE user_id = ? ORDER BY updated_at DESC", [userId]);
  return rows.map((row) => ({
    id: s(row, "id"),
    thoughtId: s(row, "thought_id"),
    mode: s(row, "mode"),
    retain: n(row, "retain_context") === 1,
    title: s(row, "title"),
    updatedAt: s(row, "updated_at"),
  }));
}

export async function setThreadRetention(userId: string, id: string, retain: boolean) {
  await run("UPDATE mentor_threads SET retain_context = ?, updated_at = ? WHERE user_id = ? AND id = ?", [
    retain ? 1 : 0,
    new Date().toISOString(),
    userId,
    id,
  ]);
  if (!retain) await run("DELETE FROM mentor_messages WHERE thread_id = ?", [id]);
}

export async function addMessage(threadId: string, role: "user" | "assistant" | "system", content: string) {
  const now = new Date().toISOString();
  await run("INSERT INTO mentor_messages (id, thread_id, role, content, created_at) VALUES (?, ?, ?, ?, ?)", [
    randomUUID(), threadId, role, content, now,
  ]);
  await run("UPDATE mentor_threads SET updated_at = ? WHERE id = ?", [now, threadId]);
}

export async function listMessages(threadId: string) {
  const rows = await many<Row>("SELECT role, content, created_at FROM mentor_messages WHERE thread_id = ? ORDER BY created_at", [threadId]);
  return rows.map((row) => ({ role: s(row, "role") as "user" | "assistant" | "system", content: s(row, "content"), createdAt: s(row, "created_at") }));
}

export async function countRecentMentorMessages(userId: string) {
  const since = new Date(Date.now() - 60 * 60 * 1000).toISOString();
  const row = await one<Row>(
    `SELECT COUNT(*) AS count FROM mentor_messages
     JOIN mentor_threads ON mentor_threads.id = mentor_messages.thread_id
     WHERE mentor_threads.user_id = ? AND mentor_messages.role = 'user' AND mentor_messages.created_at > ?`,
    [userId, since],
  );
  return n(row ?? {}, "count");
}

export async function listUsersForDispatch() {
  const rows = await many<Row>("SELECT * FROM users WHERE onboarding_complete = 1");
  return rows.map(mapUser);
}

export async function exportUserData(userId: string) {
  const user = await findUserById(userId);
  if (!user) throw new Error("Account not found.");
  const journal = await listJournal(userId);
  const voiceRows = await many<Row>("SELECT id, voice_mime, voice_note FROM journal_entries WHERE user_id = ? AND voice_note IS NOT NULL", [userId]);
  return {
    exportedAt: new Date().toISOString(),
    profile: {
      name: user.name,
      email: user.email,
      timezone: user.timezone,
      deliveryTime: user.deliveryTime,
      theme: user.theme,
      preferences: user.profile,
    },
    assignments: await listAssignments(userId),
    journal: journal.map((entry) => ({ ...entry, voiceNote: voiceRows.find((row) => s(row, "id") === entry.id) ? s(voiceRows.find((row) => s(row, "id") === entry.id)!, "voice_note") : null })),
    bookmarks: await listBookmarks(userId),
    collections: await listCollections(userId),
    follows: await listFollows(userId),
    readingProgress: await listReadingProgress(userId),
    readingLists: await listReadingLists(userId),
    modelResponses: await listModelResponses(userId),
    reviews: await listReviews(userId),
    notifications: await listNotifications(userId),
    mentorThreads: await listThreads(userId),
  };
}

export async function thoughtsForThinker(slug: string) {
  const rows = await many<Row>("SELECT * FROM thoughts WHERE thinker_slug = ? ORDER BY slug", [slug]);
  return rows.map(mapThought);
}

export async function deleteThought(slug: string) {
  await run("DELETE FROM thoughts WHERE slug = ?", [slug]);
}
