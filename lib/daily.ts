import { chooseAssignment } from "./selection";
import { getAssignment, getThought, insertAssignment, listAssignments, listFollows, listThoughts, type UserRecord } from "./store";
import { compareDates, eachDate, zonedClock } from "./time";

export async function ensureAssignment(user: UserRecord, localDate: string) {
  const today = zonedClock(user.timezone).localDate;
  if (compareDates(localDate, today) > 0) {
    throw new Error("A thought is not assigned for a future date.");
  }
  const joined = zonedClock(user.timezone, new Date(user.createdAt)).localDate;
  if (compareDates(localDate, joined) < 0) {
    return null;
  }
  const existing = await getAssignment(user.id, localDate);
  if (existing) return existing;

  const thoughts = await listThoughts();
  const follows = await listFollows(user.id);
  const favoured = Array.from(new Set([...user.profile.favouriteThinkers, ...follows]));
  let history = await listAssignments(user.id);
  for (const date of eachDate(joined, localDate)) {
    if (history.some((item) => item.localDate === date)) continue;
    const choice = chooseAssignment({
      userId: user.id,
      localDate: date,
      candidates: thoughts.map((thought) => ({
        id: thought.id,
        slug: thought.slug,
        theme: thought.theme,
        difficulty: thought.difficulty,
        thinkerSlug: thought.thinkerSlug,
        verificationStatus: thought.verificationStatus,
        angleIds: ["default", ...thought.angles.map((angle) => angle.id)],
      })),
      history: history.map((item) => ({
        thoughtId: item.thoughtId,
        angleId: item.angleId,
        localDate: item.localDate,
        theme: thoughts.find((thought) => thought.id === item.thoughtId)?.theme ?? "",
      })),
      interests: user.profile.interests,
      difficulty: user.profile.difficulty,
      favouredThinkers: favoured,
    });
    const saved = await insertAssignment(user.id, date, choice.thoughtId, choice.angleId);
    history = [...history, saved];
  }
  const assignment = history.find((item) => item.localDate === localDate) ?? (await getAssignment(user.id, localDate));
  return assignment;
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
