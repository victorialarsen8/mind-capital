import { many } from "./db";
import { parseProfile } from "./profile";
import { shiftDate, zonedClock } from "./time";

const DUBAI = "Asia/Dubai";
const PAGE_SIZE = 20;

export type SortKey =
  | "name"
  | "email"
  | "joined"
  | "lastSignIn"
  | "lastActive"
  | "days"
  | "thoughts"
  | "currentStreak"
  | "longestStreak"
  | "challenges"
  | "saved"
  | "journal"
  | "mentor"
  | "delivery"
  | "onboarded";

export type MemberRow = {
  id: string;
  name: string;
  email: string;
  joined: string;
  joinedLabel: string;
  lastSignIn: string;
  lastSignInLabel: string;
  lastActive: string;
  lastActiveLabel: string;
  days: number;
  thoughts: number;
  currentStreak: number;
  longestStreak: number;
  challenges: number;
  saved: number;
  journal: number;
  mentor: number;
  delivery: string;
  onboarded: boolean;
  loginCount: number;
};

export type AdminOverview = {
  total: number;
  newWeek: number;
  newMonth: number;
  signedToday: number;
  signedWeek: number;
  signedMonth: number;
  activeToday: number;
  averageDays: number;
  averageChallenges: number;
};

export type DayMark = { date: string; count: number };

export function adminAccess(role: string | undefined): "allow" | "missing" {
  return role === "admin" ? "allow" : "missing";
}

export function streaks(dates: string[], today: string) {
  const unique = [...new Set(dates.filter(Boolean))].sort();
  if (unique.length === 0) return { current: 0, longest: 0 };
  let longest = 1;
  let run = 1;
  for (let i = 1; i < unique.length; i += 1) {
    if (unique[i] === shiftDate(unique[i - 1], 1)) {
      run += 1;
      if (run > longest) longest = run;
    } else {
      run = 1;
    }
  }
  const last = unique[unique.length - 1];
  const yesterday = shiftDate(today, -1);
  if (last !== today && last !== yesterday) return { current: 0, longest };
  let current = 1;
  for (let i = unique.length - 1; i > 0; i -= 1) {
    if (unique[i] !== shiftDate(unique[i - 1], 1)) break;
    current += 1;
  }
  return { current, longest };
}

export function dubaiDayStart(localDate: string) {
  const [year, month, day] = localDate.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, day, -4, 0, 0, 0)).toISOString();
}

function dubaiWhen(iso: string) {
  const clock = zonedClock(DUBAI, new Date(iso));
  const [year, month, day] = clock.localDate.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day, 12));
  const short = new Intl.DateTimeFormat("en-GB", { timeZone: "UTC", day: "numeric", month: "short", year: "numeric" }).format(date);
  return { short, time: clock.hhmm };
}

export function dubaiStamp(iso: string) {
  if (!iso) return "—";
  const when = dubaiWhen(iso);
  return `${when.short}, ${when.time}`;
}

function deliveryLabel(choice: string) {
  if (choice === "widget") return "Home screen";
  if (choice === "both") return "Morning note and home screen";
  if (choice === "none") return "None";
  return "Morning note";
}

function asNumber(value: unknown) {
  if (typeof value === "bigint") return Number(value);
  if (typeof value === "number") return value;
  if (typeof value === "string" && value.trim()) return Number(value);
  return 0;
}

function asText(value: unknown) {
  return typeof value === "string" ? value : value == null ? "" : String(value);
}

type UserRow = {
  id: string;
  name: string;
  email: string;
  created_at: string;
  last_login_at: string | null;
  last_active_at: string | null;
  login_count: number | bigint | null;
  onboarding_complete: number | bigint;
  profile_json: string;
};

function indexCounts(rows: { user_id: string; n: number | bigint }[]) {
  const map = new Map<string, number>();
  for (const row of rows) map.set(asText(row.user_id), asNumber(row.n));
  return map;
}

function groupDates(rows: { user_id: string; local_date: string }[]) {
  const map = new Map<string, string[]>();
  for (const row of rows) {
    const id = asText(row.user_id);
    const date = asText(row.local_date);
    if (!date) continue;
    const list = map.get(id);
    if (list) list.push(date);
    else map.set(id, [date]);
  }
  return map;
}

export async function loadRoster(today = zonedClock(DUBAI).localDate): Promise<MemberRow[]> {
  const users = await many<UserRow>(
    `SELECT id, name, email, created_at, last_login_at, last_active_at, login_count, onboarding_complete, profile_json
     FROM users`,
  );
  const opened = groupDates(
    await many<{ user_id: string; local_date: string }>(
      `SELECT user_id, local_date FROM assignments
       UNION
       SELECT user_id, local_date FROM activity_days`,
    ),
  );
  const thoughts = indexCounts(await many("SELECT user_id, COUNT(*) AS n FROM assignments GROUP BY user_id"));
  const challenges = indexCounts(
    await many("SELECT user_id, COUNT(DISTINCT challenge_id) AS n FROM challenge_responses GROUP BY user_id"),
  );
  const saved = indexCounts(
    await many("SELECT user_id, COUNT(*) AS n FROM bookmarks WHERE content_type = 'thought' GROUP BY user_id"),
  );
  const journal = indexCounts(await many("SELECT user_id, COUNT(*) AS n FROM journal_entries GROUP BY user_id"));
  const mentor = indexCounts(
    await many(
      `SELECT mentor_threads.user_id AS user_id, COUNT(*) AS n
       FROM mentor_messages
       JOIN mentor_threads ON mentor_threads.id = mentor_messages.thread_id
       WHERE mentor_messages.role = 'user'
       GROUP BY mentor_threads.user_id`,
    ),
  );

  return users.map((user) => {
    const id = asText(user.id);
    const dates = opened.get(id) ?? [];
    const run = streaks(dates, today);
    const profile = parseProfile(user.profile_json);
    const joined = asText(user.created_at);
    const lastSignIn = asText(user.last_login_at);
    const lastActive = asText(user.last_active_at);
    return {
      id,
      name: asText(user.name),
      email: asText(user.email),
      joined,
      joinedLabel: joined ? dubaiWhen(joined).short : "—",
      lastSignIn,
      lastSignInLabel: dubaiStamp(lastSignIn),
      lastActive,
      lastActiveLabel: dubaiStamp(lastActive),
      days: new Set(dates).size,
      thoughts: thoughts.get(id) ?? 0,
      currentStreak: run.current,
      longestStreak: run.longest,
      challenges: challenges.get(id) ?? 0,
      saved: saved.get(id) ?? 0,
      journal: journal.get(id) ?? 0,
      mentor: mentor.get(id) ?? 0,
      delivery: deliveryLabel(profile.deliveryChoice),
      onboarded: asNumber(user.onboarding_complete) === 1,
      loginCount: asNumber(user.login_count),
    };
  });
}

function inWindow(iso: string, startIso: string) {
  return Boolean(iso) && iso >= startIso;
}

export function buildOverview(members: MemberRow[], signInUsers: Map<string, string[]>, activeTodayIds: Set<string>, today: string): AdminOverview {
  const weekStart = dubaiDayStart(shiftDate(today, -6));
  const monthStart = dubaiDayStart(shiftDate(today, -29));
  const dayStart = dubaiDayStart(today);
  const signed = (start: string) => {
    let count = 0;
    for (const times of signInUsers.values()) {
      if (times.some((iso) => inWindow(iso, start))) count += 1;
    }
    return count;
  };
  const total = members.length;
  const days = members.reduce((sum, member) => sum + member.days, 0);
  const challenges = members.reduce((sum, member) => sum + member.challenges, 0);
  return {
    total,
    newWeek: members.filter((member) => inWindow(member.joined, weekStart)).length,
    newMonth: members.filter((member) => inWindow(member.joined, monthStart)).length,
    signedToday: signed(dayStart),
    signedWeek: signed(weekStart),
    signedMonth: signed(monthStart),
    activeToday: activeTodayIds.size,
    averageDays: total ? Math.round((days / total) * 10) / 10 : 0,
    averageChallenges: total ? Math.round((challenges / total) * 10) / 10 : 0,
  };
}

export async function loadOverview(members: MemberRow[], today = zonedClock(DUBAI).localDate) {
  const signIns = await many<{ user_id: string; created_at: string }>("SELECT user_id, created_at FROM sign_ins");
  const byUser = new Map<string, string[]>();
  for (const row of signIns) {
    const id = asText(row.user_id);
    const list = byUser.get(id);
    const at = asText(row.created_at);
    if (list) list.push(at);
    else byUser.set(id, [at]);
  }
  const dayStart = dubaiDayStart(today);
  const activeRows = await many<{ user_id: string }>(
    `SELECT user_id FROM activity_days WHERE local_date = ?
     UNION
     SELECT id AS user_id FROM users WHERE last_active_at >= ?`,
    [today, dayStart],
  );
  const activeTodayIds = new Set(activeRows.map((row) => asText(row.user_id)));
  const opened = await many<{ user_id: string; local_date: string }>(
    `SELECT user_id, local_date FROM assignments
     UNION
     SELECT user_id, local_date FROM activity_days`,
  );
  const chart: DayMark[] = [];
  for (let offset = 29; offset >= 0; offset -= 1) {
    const date = shiftDate(today, -offset);
    const people = new Set<string>();
    for (const row of opened) {
      if (asText(row.local_date) === date) people.add(asText(row.user_id));
    }
    chart.push({ date, count: people.size });
  }
  return { overview: buildOverview(members, byUser, activeTodayIds, today), chart };
}

const SORTS = new Set<SortKey>([
  "name",
  "email",
  "joined",
  "lastSignIn",
  "lastActive",
  "days",
  "thoughts",
  "currentStreak",
  "longestStreak",
  "challenges",
  "saved",
  "journal",
  "mentor",
  "delivery",
  "onboarded",
]);

export function parseSort(value: string | undefined): SortKey {
  return SORTS.has(value as SortKey) ? (value as SortKey) : "joined";
}

export function parseDir(value: string | undefined, sort: SortKey): "asc" | "desc" {
  if (value === "asc" || value === "desc") return value;
  return sort === "name" || sort === "email" || sort === "delivery" ? "asc" : "desc";
}

export function filterMembers(members: MemberRow[], query: string) {
  const needle = query.trim().toLowerCase();
  if (!needle) return members;
  return members.filter((member) => member.name.toLowerCase().includes(needle) || member.email.toLowerCase().includes(needle));
}

export function sortMembers(members: MemberRow[], sort: SortKey, dir: "asc" | "desc") {
  const sign = dir === "asc" ? 1 : -1;
  return [...members].sort((a, b) => {
    const left = a[sort];
    const right = b[sort];
    if (typeof left === "number" && typeof right === "number") return (left - right) * sign || a.name.localeCompare(b.name);
    if (typeof left === "boolean" && typeof right === "boolean") return (Number(left) - Number(right)) * sign || a.name.localeCompare(b.name);
    return String(left).localeCompare(String(right)) * sign || a.name.localeCompare(b.name);
  });
}

export function pageMembers(members: MemberRow[], page: number) {
  const pages = Math.max(1, Math.ceil(members.length / PAGE_SIZE));
  const current = Math.min(Math.max(1, page), pages);
  const start = (current - 1) * PAGE_SIZE;
  return { page: current, pages, rows: members.slice(start, start + PAGE_SIZE) };
}

export async function memberProgress(id: string, today = zonedClock(DUBAI).localDate) {
  const rows = await many<{ local_date: string }>(
    `SELECT local_date FROM assignments WHERE user_id = ?
     UNION
     SELECT local_date FROM activity_days WHERE user_id = ?`,
    [id, id],
  );
  const dates = new Set(rows.map((row) => asText(row.local_date)));
  const marks: { date: string; active: boolean }[] = [];
  for (let offset = 29; offset >= 0; offset -= 1) {
    const date = shiftDate(today, -offset);
    marks.push({ date, active: dates.has(date) });
  }
  return marks;
}

const CSV_HEADER = [
  "Name",
  "Email",
  "Joined",
  "Last sign-in",
  "Last active",
  "Days opened",
  "Thoughts viewed",
  "Current streak",
  "Longest streak",
  "Challenges completed",
  "Thoughts saved",
  "Journal entries",
  "Mentor messages",
  "Delivery",
  "Onboarding complete",
];

function csvCell(value: string | number) {
  const text = String(value);
  if (/[",\n\r]/.test(text)) return `"${text.replace(/"/g, '""')}"`;
  return text;
}

export function membersCsv(members: MemberRow[]) {
  const lines = [
    CSV_HEADER.map(csvCell).join(","),
    ...members.map((member) =>
      [
        member.name,
        member.email,
        member.joinedLabel,
        member.lastSignInLabel,
        member.lastActiveLabel,
        member.days,
        member.thoughts,
        member.currentStreak,
        member.longestStreak,
        member.challenges,
        member.saved,
        member.journal,
        member.mentor,
        member.delivery,
        member.onboarded ? "Yes" : "No",
      ]
        .map(csvCell)
        .join(","),
    ),
  ];
  return `${lines.join("\r\n")}\r\n`;
}

export function formatAverage(value: number) {
  return Number.isInteger(value) ? String(value) : value.toFixed(1);
}
