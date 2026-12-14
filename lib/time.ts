export type ZonedClock = {
  localDate: string;
  hhmm: string;
  weekday: string;
  year: string;
  month: string;
  day: string;
};

export function isValidTimeZone(timeZone: string) {
  try {
    new Intl.DateTimeFormat("en-US", { timeZone });
    return true;
  } catch {
    return false;
  }
}

export function zonedClock(timeZone: string, date = new Date()): ZonedClock {
  const zone = isValidTimeZone(timeZone) ? timeZone : "Asia/Dubai";
  const fmt = new Intl.DateTimeFormat("en-US", {
    timeZone: zone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
    weekday: "short",
  });
  const parts = Object.fromEntries(
    fmt
      .formatToParts(date)
      .filter((part) => part.type !== "literal")
      .map((part) => [part.type, part.value]),
  );
  let hour = parts.hour ?? "00";
  if (hour === "24") hour = "00";
  return {
    localDate: `${parts.year}-${parts.month}-${parts.day}`,
    hhmm: `${hour}:${parts.minute}`,
    weekday: parts.weekday ?? "",
    year: parts.year ?? "",
    month: parts.month ?? "",
    day: parts.day ?? "",
  };
}

export function formatLongDate(localDate: string) {
  const [year, month, day] = localDate.split("-").map(Number);
  if (!year || !month || !day) return localDate;
  const date = new Date(Date.UTC(year, month - 1, day, 12));
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: "UTC",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}

export function shiftDate(localDate: string, days: number) {
  const [year, month, day] = localDate.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day + days, 12));
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, "0");
  const d = String(date.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function compareDates(a: string, b: string) {
  if (a === b) return 0;
  return a < b ? -1 : 1;
}

export function daysBetween(start: string, end: string) {
  const [ys, ms, ds] = start.split("-").map(Number);
  const [ye, me, de] = end.split("-").map(Number);
  const a = Date.UTC(ys, ms - 1, ds);
  const b = Date.UTC(ye, me - 1, de);
  return Math.round((b - a) / 86_400_000);
}

export function eachDate(start: string, end: string) {
  const dates: string[] = [];
  if (compareDates(start, end) > 0) return dates;
  let cursor = start;
  while (compareDates(cursor, end) <= 0) {
    dates.push(cursor);
    cursor = shiftDate(cursor, 1);
    if (dates.length > 4000) break;
  }
  return dates;
}

export function isoWeekKey(localDate: string) {
  const [year, month, day] = localDate.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  const weekday = date.getUTCDay() || 7;
  date.setUTCDate(date.getUTCDate() + 4 - weekday);
  const isoYear = date.getUTCFullYear();
  const yearStart = new Date(Date.UTC(isoYear, 0, 1));
  const week = Math.ceil(((date.getTime() - yearStart.getTime()) / 86_400_000 + 1) / 7);
  return `${isoYear}-W${String(week).padStart(2, "0")}`;
}

export function monthKey(localDate: string) {
  return localDate.slice(0, 7);
}

export function monthBounds(month: string) {
  const [year, mon] = month.split("-").map(Number);
  const start = `${month}-01`;
  const last = new Date(Date.UTC(year, mon, 0)).getUTCDate();
  const end = `${month}-${String(last).padStart(2, "0")}`;
  return { start, end };
}

export function weekBounds(weekKey: string) {
  const match = /^(\d{4})-W(\d{2})$/.exec(weekKey);
  if (!match) return null;
  const year = Number(match[1]);
  const week = Number(match[2]);
  const jan4 = new Date(Date.UTC(year, 0, 4));
  const jan4Weekday = jan4.getUTCDay() || 7;
  const monday = new Date(jan4);
  monday.setUTCDate(jan4.getUTCDate() - jan4Weekday + 1 + (week - 1) * 7);
  const start = monday.toISOString().slice(0, 10);
  return { start, end: shiftDate(start, 6) };
}

export function isValidTime(value: string) {
  return /^([01]\d|2[0-3]):[0-5]\d$/.test(value);
}

export function timeReached(nowHHmm: string, targetHHmm: string, granularity: "minute" | "hour" | "day") {
  if (granularity === "day") return true;
  if (granularity === "hour") return nowHHmm.slice(0, 2) === targetHHmm.slice(0, 2);
  return nowHHmm === targetHHmm;
}

export function weekdayOf(localDate: string) {
  const [year, month, day] = localDate.split("-").map(Number);
  return ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][new Date(Date.UTC(year, month - 1, day)).getUTCDay()];
}
