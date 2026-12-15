import { one, run } from "./db";

const MAX_BYTES = 100_000;

export async function saveAvatar(userId: string, mime: string, data: string) {
  if (mime !== "image/jpeg" && mime !== "image/webp") throw new Error("Choose a photograph.");
  const clean = data.replace(/^data:[^,]*,/, "").replace(/\s/g, "");
  if (!/^[A-Za-z0-9+/=]+$/.test(clean)) throw new Error("That photograph could not be read.");
  const bytes = Buffer.from(clean, "base64");
  if (bytes.length < 32 || bytes.length > MAX_BYTES) throw new Error("Choose a smaller photograph.");
  const now = new Date().toISOString();
  await run(
    `INSERT INTO avatars (user_id, mime, data, updated_at) VALUES (?, ?, ?, ?)
     ON CONFLICT(user_id) DO UPDATE SET mime = excluded.mime, data = excluded.data, updated_at = excluded.updated_at`,
    [userId, mime, clean, now],
  );
}

export async function getAvatar(userId: string) {
  const row = await one<Record<string, unknown>>("SELECT mime, data FROM avatars WHERE user_id = ?", [userId]);
  if (!row || typeof row.data !== "string" || !row.data) return null;
  const mime = row.mime === "image/webp" ? "image/webp" : "image/jpeg";
  return { mime, bytes: Buffer.from(row.data, "base64") };
}

export async function hasAvatar(userId: string) {
  const row = await one("SELECT user_id FROM avatars WHERE user_id = ?", [userId]);
  return Boolean(row);
}

export async function deleteAvatar(userId: string) {
  await run("DELETE FROM avatars WHERE user_id = ?", [userId]);
}
