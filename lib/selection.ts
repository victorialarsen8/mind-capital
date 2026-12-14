export type ThoughtCandidate = {
  id: string;
  slug: string;
  theme: string;
  difficulty: string;
  thinkerSlug: string;
  verificationStatus: string;
  angleIds: string[];
};

export type HistoryItem = {
  thoughtId: string;
  angleId: string;
  localDate: string;
  theme: string;
};

export type Choice = { thoughtId: string; angleId: string; reason: string };

function hashString(value: string) {
  let hash = 2166136261;
  for (let i = 0; i < value.length; i += 1) {
    hash ^= value.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function daysBetween(start: string, end: string) {
  const [ys, ms, ds] = start.split("-").map(Number);
  const [ye, me, de] = end.split("-").map(Number);
  return Math.round((Date.UTC(ye, me - 1, de) - Date.UTC(ys, ms - 1, ds)) / 86_400_000);
}

function unusedAngle(thought: ThoughtCandidate, used: Set<string>) {
  const extras = thought.angleIds.filter((id) => id !== "default" && !used.has(id));
  if (!used.has("default")) return "default";
  return extras[0] ?? "default";
}

/**
 * Picks a daily thought for one person and one local date.
 * The same inputs always return the same choice. Recent thoughts are avoided.
 * Every third day, themes outside the person's stated interests are preferred,
 * so the library does not become an echo chamber.
 */
export function chooseAssignment(options: {
  userId: string;
  localDate: string;
  candidates: ThoughtCandidate[];
  history: HistoryItem[];
  interests: string[];
  difficulty: string;
  favouredThinkers: string[];
  avoidDays?: number;
}): Choice {
  const avoidDays = options.avoidDays ?? 45;
  const prior = options.history.filter((item) => item.localDate < options.localDate);
  const recent = prior.filter((item) => daysBetween(item.localDate, options.localDate) <= avoidDays);
  const recentIds = new Set(recent.map((item) => item.thoughtId));
  const last = prior[prior.length - 1];
  const epochDay = daysBetween("2020-01-01", options.localDate);
  const forceUnfamiliar = options.interests.length > 0 && epochDay % 3 === 2;
  const usable = options.candidates.filter((thought) => thought.verificationStatus !== "ai_unverified");
  const pool = usable.length > 0 ? usable : options.candidates;
  if (pool.length === 0) {
    throw new Error("The content library has no thoughts to assign.");
  }

  const ranked = pool
    .map((thought) => {
      const usedAngles = new Set(
        prior.filter((item) => item.thoughtId === thought.id).map((item) => item.angleId),
      );
      let score = 0;
      if (!recentIds.has(thought.id)) score += 12;
      else score -= 20;
      if (last && thought.theme === last.theme) score -= 7;
      else if (last) score += 2;
      const interested = options.interests.includes(thought.theme);
      if (forceUnfamiliar) score += interested ? -4 : 6;
      else if (interested) score += 3;
      else score += 1;
      if (thought.difficulty === options.difficulty) score += 2;
      if (thought.thinkerSlug && options.favouredThinkers.includes(thought.thinkerSlug)) score += 2;
      if (thought.verificationStatus === "verified") score += 3;
      if (thought.verificationStatus === "needs_review") score -= 6;
      const angleId = unusedAngle(thought, usedAngles);
      if (angleId !== "default" && recentIds.has(thought.id)) score += 4;
      const tie = hashString(`${options.userId}:${options.localDate}:${thought.slug}`);
      return { thought, score, tie, angleId };
    })
    .sort((a, b) => b.score - a.score || a.tie - b.tie);

  const winner = ranked[0];
  const reason = forceUnfamiliar
    ? "Unfamiliar-theme day: interests were weighted down so the library does not only repeat them."
    : recentIds.has(winner.thought.id)
      ? "The recent window was exhausted, so an older thought returns on a different angle where one exists."
      : "Selected from thoughts not shown in the recent window, with theme rotation.";
  return { thoughtId: winner.thought.id, angleId: winner.angleId, reason };
}
