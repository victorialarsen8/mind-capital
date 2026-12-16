const HINTS: Record<string, string[]> = {
  business: ["business", "strategy", "organisation", "organization", "management"],
  wealth: ["wealth", "finance", "financial", "capital", "investing", "money"],
  power: ["power", "influence", "politics", "negotiation"],
  innovation: ["innovation", "curiosity", "science", "technology", "invention"],
  psychology: ["psychology", "behaviour", "behavior", "mind"],
  philosophy: ["philosophy", "ethics", "moral"],
  decision: ["decision", "judgment", "judgement", "risk"],
  global: ["global", "history", "geopolitics", "society", "sociology"],
};

export function interestMatch(interests: string[], labels: string[]) {
  if (!interests.length || !labels.length) return false;
  const hints = new Set<string>();
  for (const interest of interests) {
    hints.add(interest.toLowerCase());
    for (const word of HINTS[interest] ?? [interest.toLowerCase()]) hints.add(word);
  }
  return labels.some((label) => {
    const value = label.toLowerCase();
    for (const hint of hints) {
      if (value === hint || value.includes(hint)) return true;
    }
    return false;
  });
}

export function arrangeLibrary<T>(items: T[], score: (item: T) => number) {
  return items
    .map((item, index) => ({ item, index, score: score(item) }))
    .sort((a, b) => b.score - a.score || a.index - b.index)
    .map((row) => row.item);
}
