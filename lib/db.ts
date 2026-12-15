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

export async function ensureReady() {
  if (!globalForDb.__dpReady) {
    const client = getDb();
    globalForDb.__dpReady = client.executeMultiple(SCHEMA).then(async () => {
      for (const table of PLAIN_TABLES) {
        const info = await client.execute(`PRAGMA table_info(${table})`);
        const names = info.rows.map((row) => String(row.name));
        if (!names.includes("plain_words")) {
          await client.execute(`ALTER TABLE ${table} ADD COLUMN plain_words TEXT NOT NULL DEFAULT ''`);
        }
      }
    });
  }
  return globalForDb.__dpReady;
}

export async function run(sql: string, args: InValue[] = []) {
  await ensureReady();
  return getDb().execute({ sql, args });
}

export async function one<T extends Record<string, unknown>>(sql: string, args: InValue[] = []) {
  const result = await run(sql, args);
  return (result.rows[0] as unknown as T | undefined) ?? null;
}

export async function many<T extends Record<string, unknown>>(sql: string, args: InValue[] = []) {
  const result = await run(sql, args);
  return result.rows as unknown as T[];
}
