const BLOCKED = [
  "fuck", "fucking", "shit", "bitch", "asshole", "cunt", "nigger", "nigga", "faggot", "retard",
];

export function abusive(text: string) {
  const folded = text.toLowerCase().replace(/[^a-z0-9\s]/g, " ");
  return BLOCKED.some((word) => new RegExp(`\\b${word}\\b`, "i").test(folded));
}

export function plainNote(value: string) {
  return value.replace(/\s+/g, " ").trim();
}

export function overPostLimit(createdAt: string[], now = Date.now()) {
  const cutoff = now - 60 * 60 * 1000;
  return createdAt.filter((iso) => Date.parse(iso) >= cutoff).length >= 10;
}

export function relativeTime(iso: string, now = Date.now()) {
  const delta = Math.max(0, now - Date.parse(iso));
  const minutes = Math.floor(delta / 60000);
  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return hours === 1 ? "1 hour ago" : `${hours} hours ago`;
  const days = Math.floor(hours / 24);
  if (days === 1) return "Yesterday";
  if (days < 14) return `${days} days ago`;
  return new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });
}
