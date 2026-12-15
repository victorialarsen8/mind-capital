export const LIBRARY_SHELVES = [
  { id: "themes", href: "/explore", label: "Themes" },
  { id: "thinkers", href: "/thinkers", label: "Thinkers" },
  { id: "models", href: "/models", label: "Models" },
  { id: "books", href: "/library", label: "Books" },
  { id: "perspectives", href: "/perspectives", label: "Perspectives" },
  { id: "challenges", href: "/challenges", label: "Challenges" },
] as const;

export type ShelfId = (typeof LIBRARY_SHELVES)[number]["id"];

export function shelfQuery(value: string) {
  return value.trim().toLowerCase();
}

export function matchesQuery(parts: Array<string | readonly string[] | null | undefined>, query: string) {
  const needle = shelfQuery(query);
  if (!needle) return true;
  const haystack = parts
    .flatMap((part) => (part == null ? [] : typeof part === "string" ? [part] : [...part]))
    .join("\n")
    .toLowerCase();
  return haystack.includes(needle);
}

export function visiblePage<T>(items: T[], pageRaw: string | undefined, size = 24) {
  const parsed = Number.parseInt(pageRaw || "1", 10);
  const page = Number.isFinite(parsed) && parsed > 0 ? parsed : 1;
  return { page, total: items.length, items: items.slice(0, page * size) };
}

export function elsewhere(current: ShelfId, hits: Partial<Record<ShelfId, number>>, query: string) {
  const q = query.trim();
  if (!q) return [];
  return LIBRARY_SHELVES.filter((shelf) => shelf.id !== current && (hits[shelf.id] || 0) > 0).map((shelf) => ({
    href: `${shelf.href}?q=${encodeURIComponent(q)}`,
    label: shelf.label,
  }));
}
