import fs from "fs";
import path from "path";
import { createClient, type Client, type InValue } from "@libsql/client";
import { SCHEMA } from "./schema";

const globalForDb = globalThis as unknown as { __dpClient?: Client; __dpReady?: Promise<void> };

function firstEnv(...names: string[]) {
  for (const name of names) {
    const value = process.env[name]?.trim();
    if (value) return value;
  }
  return "";
}

export function databaseUrl() {
  const configured = firstEnv("DATABASE_URL", "TURSO_DATABASE_URL");
  if (configured) return configured;
  return `file:${path.join(process.cwd(), "data", "app.db")}`;
}

export function databaseAuthToken() {
  return firstEnv("DATABASE_AUTH_TOKEN", "TURSO_AUTH_TOKEN") || undefined;
}

export function getDb(): Client {
  if (!globalForDb.__dpClient) {
    const url = databaseUrl();
    if (url.startsWith("file:")) {
      const filePath = url.slice("file:".length);
      fs.mkdirSync(path.dirname(filePath), { recursive: true });
    }
    globalForDb.__dpClient = createClient({
      url,
      authToken: databaseAuthToken(),
    });
  }
  return globalForDb.__dpClient;
}

export function resetDbForTests(client: Client | null) {
  globalForDb.__dpClient = client ?? undefined;
  globalForDb.__dpReady = undefined;
}

const PLAIN_TABLES = ["thinkers", "thoughts", "models", "books", "contrasts", "challenges"];

function resetCachedDb() {
  globalForDb.__dpClient = undefined;
  globalForDb.__dpReady = undefined;
}

export function isTransientDbError(error: unknown) {
  const parts: string[] = [];
  let current: unknown = error;
  for (let depth = 0; depth < 6 && current; depth += 1) {
    if (current instanceof Error) {
      parts.push(current.message);
      const code = (current as { code?: string }).code;
      if (code) parts.push(code);
      current = current.cause;
    } else {
      parts.push(String(current));
      break;
    }
  }
  const text = parts.join(" ").toLowerCase();
  return ["fetch failed", "etimedout", "econnreset", "econnrefused", "socket hang up"].some((token) => text.includes(token));
}

export async function ensureReady() {
  if (!globalForDb.__dpReady) {
    const client = getDb();
    const ready = client.executeMultiple(SCHEMA).then(async () => {
      for (const table of PLAIN_TABLES) {
        const info = await client.execute(`PRAGMA table_info(${table})`);
        const names = info.rows.map((row) => String(row.name));
        if (!names.includes("plain_words")) {
          await client.execute(`ALTER TABLE ${table} ADD COLUMN plain_words TEXT NOT NULL DEFAULT ''`);
        }
      }
      const users = await client.execute("PRAGMA table_info(users)");
      const userColumns = new Set(users.rows.map((row) => String(row.name)));
      if (!userColumns.has("last_login_at")) await client.execute("ALTER TABLE users ADD COLUMN last_login_at TEXT");
      if (!userColumns.has("login_count")) await client.execute("ALTER TABLE users ADD COLUMN login_count INTEGER NOT NULL DEFAULT 0");
      if (!userColumns.has("last_active_at")) await client.execute("ALTER TABLE users ADD COLUMN last_active_at TEXT");
    }).catch((error: unknown) => {
      if (globalForDb.__dpReady === ready) resetCachedDb();
      throw error;
    });
    globalForDb.__dpReady = ready;
  }
  return globalForDb.__dpReady;
}

function waitForRetry() {
  return new Promise((resolve) => setTimeout(resolve, 300));
}

export async function run(sql: string, args: InValue[] = []) {
  try {
    await ensureReady();
    return await getDb().execute({ sql, args });
  } catch (error) {
    if (!isTransientDbError(error)) throw error;
    resetCachedDb();
    await waitForRetry();
    await ensureReady();
    return getDb().execute({ sql, args });
  }
}

export async function one<T extends Record<string, unknown>>(sql: string, args: InValue[] = []) {
  const result = await run(sql, args);
  return (result.rows[0] as unknown as T | undefined) ?? null;
}

export async function many<T extends Record<string, unknown>>(sql: string, args: InValue[] = []) {
  const result = await run(sql, args);
  return result.rows as unknown as T[];
}
