import { createHash } from "crypto";
import { daysBetween, formatLongDate, zonedClock } from "./time";

export function firstName(name: string) {
  return name.trim().split(/\s+/)[0] || name;
}

export function greeting(name: string, timeZone: string, date = new Date()) {
  const hour = Number(zonedClock(timeZone, date).hhmm.slice(0, 2));
  const part = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
  return `${part}, ${firstName(name)}`;
}

export function editionNumber(localDate: string) {
  const yearStart = `${localDate.slice(0, 4)}-01-01`;
  const n = daysBetween(yearStart, localDate) + 1;
  return `No. ${String(Math.max(n, 1)).padStart(3, "0")}`;
}

export function memberNumber(userId: string) {
  const digest = createHash("sha256").update(userId).digest();
  const n = (digest.readUInt16BE(0) % 9000) + 1000;
  return String(n);
}

export function memberSince(createdAt: string, timeZone: string) {
  const local = zonedClock(timeZone, new Date(createdAt)).localDate;
  return formatLongDate(local);
}
