import { randomUUID } from "crypto";
import { many, one, run } from "./db";
import { abusive, overPostLimit, plainNote } from "./moderation";
import { getThought } from "./store";

type Row = Record<string, unknown>;

function s(row: Row, key: string) {
  const value = row[key];
  return typeof value === "string" ? value : value == null ? "" : String(value);
}

export type DiscussionPost = {
  id: string;
  userId: string;
  name: string;
  hasPhoto: boolean;
  body: string;
  createdAt: string;
  updatedAt: string;
  mine: boolean;
};

export async function listDiscussion(thoughtId: string, viewerId: string, localDate: string): Promise<DiscussionPost[]> {
  if (!thoughtId || !localDate) return [];
  const rows = await many<Row>(
    `SELECT p.id, p.user_id, p.body, p.created_at, p.updated_at, u.name,
            CASE WHEN a.user_id IS NULL THEN 0 ELSE 1 END AS has_photo
     FROM discussion_posts p
     JOIN users u ON u.id = p.user_id
     LEFT JOIN avatars a ON a.user_id = p.user_id
     WHERE p.thought_id = ? AND p.local_date = ? AND p.hidden = 0
       AND p.user_id NOT IN (SELECT blocked_id FROM discussion_blocks WHERE blocker_id = ?)
     ORDER BY p.created_at ASC`,
    [thoughtId, localDate, viewerId],
  );
  return rows.map((row) => ({
    id: s(row, "id"),
    userId: s(row, "user_id"),
    name: s(row, "name"),
    hasPhoto: Number(row.has_photo) === 1,
    body: s(row, "body"),
    createdAt: s(row, "created_at"),
    updatedAt: s(row, "updated_at"),
    mine: s(row, "user_id") === viewerId,
  }));
}

async function recentPostTimes(userId: string) {
  const rows = await many<Row>(
    "SELECT created_at FROM discussion_posts WHERE user_id = ? AND created_at > ?",
    [userId, new Date(Date.now() - 60 * 60 * 1000).toISOString()],
  );
  return rows.map((row) => s(row, "created_at"));
}

export async function addDiscussionPost(input: { userId: string; thoughtId: string; localDate: string; body: string }) {
  const body = plainNote(input.body);
  if (!body || body.length > 1000) return { error: "Keep the note to a short paragraph." } as const;
  if (abusive(body)) return { error: "That note can't be posted." } as const;
  if (!(await getThought(input.thoughtId))) return { error: "That thought is not in the library." } as const;
  if (overPostLimit(await recentPostTimes(input.userId))) return { error: "That's enough for this hour." } as const;
  const now = new Date().toISOString();
  const id = randomUUID();
  await run(
    `INSERT INTO discussion_posts (id, user_id, thought_id, local_date, body, hidden, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, 0, ?, ?)`,
    [id, input.userId, input.thoughtId, input.localDate, body, now, now],
  );
  return { id } as const;
}

export async function editDiscussionPost(userId: string, id: string, bodyRaw: string, isAdmin = false) {
  const body = plainNote(bodyRaw);
  if (!body || body.length > 1000) return { error: "Keep the note to a short paragraph." } as const;
  if (abusive(body)) return { error: "That note can't be posted." } as const;
  const row = await one<Row>("SELECT user_id FROM discussion_posts WHERE id = ?", [id]);
  if (!row) return { error: "That note is gone." } as const;
  if (!isAdmin && s(row, "user_id") !== userId) return { error: "That note is not yours." } as const;
  await run("UPDATE discussion_posts SET body = ?, updated_at = ? WHERE id = ?", [body, new Date().toISOString(), id]);
  return { ok: true } as const;
}

export async function deleteDiscussionPost(userId: string, id: string, isAdmin = false) {
  const row = await one<Row>("SELECT user_id FROM discussion_posts WHERE id = ?", [id]);
  if (!row) return { error: "That note is gone." } as const;
  if (!isAdmin && s(row, "user_id") !== userId) return { error: "That note is not yours." } as const;
  await run("DELETE FROM discussion_posts WHERE id = ?", [id]);
  return { ok: true } as const;
}

export async function reportDiscussionPost(reporterId: string, id: string, reasonRaw: string) {
  const reason = plainNote(reasonRaw);
  if (!reason || reason.length > 200) return { error: "Add a short reason." } as const;
  const row = await one<Row>("SELECT user_id FROM discussion_posts WHERE id = ?", [id]);
  if (!row) return { error: "That note is gone." } as const;
  if (s(row, "user_id") === reporterId) return { error: "You can edit your own note." } as const;
  await run(
    `INSERT INTO discussion_reports (id, post_id, reporter_id, reason, created_at) VALUES (?, ?, ?, ?, ?)
     ON CONFLICT(post_id, reporter_id) DO UPDATE SET reason = excluded.reason, created_at = excluded.created_at`,
    [randomUUID(), id, reporterId, reason, new Date().toISOString()],
  );
  return { ok: true } as const;
}

export async function blockMember(blockerId: string, blockedId: string) {
  if (!blockedId || blockerId === blockedId) return { error: "That member can't be blocked." } as const;
  const person = await one<Row>("SELECT id FROM users WHERE id = ?", [blockedId]);
  if (!person) return { error: "That member is not here." } as const;
  await run(
    `INSERT INTO discussion_blocks (blocker_id, blocked_id, created_at) VALUES (?, ?, ?)
     ON CONFLICT(blocker_id, blocked_id) DO NOTHING`,
    [blockerId, blockedId, new Date().toISOString()],
  );
  return { ok: true } as const;
}

export async function unblockMember(blockerId: string, blockedId: string) {
  await run("DELETE FROM discussion_blocks WHERE blocker_id = ? AND blocked_id = ?", [blockerId, blockedId]);
}

export async function hideDiscussionPost(id: string) {
  await run("UPDATE discussion_posts SET hidden = 1, updated_at = ? WHERE id = ?", [new Date().toISOString(), id]);
}

export type ReportRow = {
  id: string;
  postId: string;
  reason: string;
  createdAt: string;
  body: string;
  author: string;
  hidden: boolean;
};

export async function listReports(): Promise<ReportRow[]> {
  const rows = await many<Row>(
    `SELECT r.id, r.post_id, r.reason, r.created_at, p.body, p.hidden, u.name
     FROM discussion_reports r
     JOIN discussion_posts p ON p.id = r.post_id
     JOIN users u ON u.id = p.user_id
     ORDER BY r.created_at DESC
     LIMIT 80`,
  );
  return rows.map((row) => ({
    id: s(row, "id"),
    postId: s(row, "post_id"),
    reason: s(row, "reason"),
    createdAt: s(row, "created_at"),
    body: s(row, "body"),
    author: s(row, "name"),
    hidden: Number(row.hidden) === 1,
  }));
}
