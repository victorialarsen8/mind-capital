import { chooseSharedThought } from "./selection";
import {
  getAssignment,
  getDailyThought,
  getThought,
  insertAssignment,
  insertDailyThought,
  listDailyThoughts,
  listThoughts,
  type UserRecord,
} from "./store";
import { compareDates, zonedClock } from "./time";

export const SHARED_FROM = "2026-12-17";

export async function ensureDailyThought(localDate: string) {
  const existing = await getDailyThought(localDate);
  if (existing) return existing;
  const history = await listDailyThoughts();
  const choice = chooseSharedThought({
    localDate,
    candidates: await thoughtCandidates(),
    history,
  });
  return insertDailyThought(localDate, choice.thoughtId, choice.angleId);
}

export async function ensureAssignment(user: UserRecord, localDate: string) {
  const today = zonedClock(user.timezone).localDate;
  if (compareDates(localDate, today) > 0) {
    throw new Error("A thought is not assigned for a future date.");
  }
  const joined = zonedClock(user.timezone, new Date(user.createdAt)).localDate;
  if (compareDates(localDate, joined) < 0) return null;
  const existing = await getAssignment(user.id, localDate);
  if (existing) return existing;
  if (compareDates(localDate, SHARED_FROM) < 0) {
    const choice = chooseSharedThought({ localDate, candidates: await thoughtCandidates(), history: [] });
    return insertAssignment(user.id, localDate, choice.thoughtId, choice.angleId);
  }
  const shared = await ensureDailyThought(localDate);
  return insertAssignment(user.id, localDate, shared.thoughtId, shared.angleId);
}

async function thoughtCandidates() {
  const thoughts = await listThoughts();
  return thoughts.map((thought) => ({
    id: thought.id,
    slug: thought.slug,
    theme: thought.theme,
    difficulty: thought.difficulty,
    thinkerSlug: thought.thinkerSlug,
    verificationStatus: thought.verificationStatus,
    angleIds: ["default", ...thought.angles.map((angle) => angle.id)],
  }));
}

export async function loadDaily(user: UserRecord, localDate: string) {
  const assignment = await ensureAssignment(user, localDate);
  if (!assignment) return null;
  const thought = await getThought(assignment.thoughtId);
  if (!thought) throw new Error("The assigned thought is no longer in the library.");
  const angle = assignment.angleId === "default" ? null : thought.angles.find((item) => item.id === assignment.angleId) ?? null;
  return {
    assignment,
    thought,
    perspective: angle?.perspective ?? thought.perspective,
    question: angle?.question ?? thought.question,
    angleLabel: angle?.label ?? null,
  };
}
