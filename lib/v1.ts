import { NextResponse } from "next/server";
import { z } from "zod";
import { loadAppearance } from "./appearance";
import { roleForEmail, integrationStatus } from "./config";
import { loadDaily } from "./daily";
import { arrangeLibrary, interestMatch } from "./library-order";
import { addDiscussionPost, blockMember, deleteDiscussionPost, editDiscussionPost, listDiscussion, reportDiscussionPost } from "./discussion";
import { mentorTurn } from "./mentor-turn";
import { hashPassword, verifyPassword } from "./password";
import { parseProfile, profileSchema } from "./profile";
import { publicUser } from "./public-user";
import { writeMonthlyReview, writeWeeklyReview } from "./review-service";
import { hashToken, issueToken, userFromAuthorization } from "./session";
import {
  clearLoginFailures,
  createUser,
  deleteExpoPushToken,
  deleteSession,
  deleteJournal,
  deleteUser,
  exportUserData,
  findUserByEmail,
  followThinker,
  getBook,
  getChallenge,
  getContrast,
  getJournal,
  getModel,
  getModelResponse,
  getConclusion,
  getThinker,
  getThread,
  getVoice,
  isBookmarked,
  latestChallengeResponse,
  listBookmarks,
  listBooks,
  listChallenges,
  listContrasts,
  listExpoPushTokens,
  listFollows,
  listMessages,
  listModels,
  listNotifications,
  listReviews,
  listThinkers,
  listThreads,
  listThoughts,
  markAllRead,
  markNotificationRead,
  recentLoginFailures,
  recordLoginFailure,
  recordSignIn,
  reconcileAdminRole,
  saveChallengeResponse,
  saveConclusion,
  saveExpoPushToken,
  saveJournal,
  saveModelResponse,
  searchJournal,
  setPasswordHash,
  setReadingStatus,
  thoughtsForThinker,
  toggleBookmark,
  updateUser,
  type UserRecord,
} from "./store";
import { DIFFICULTIES, GOALS, LEARNING_STYLES, MENTOR_MODES, THEMES, themeById } from "./themes";
import { editionNumber } from "./membership";
import { formatLongDate, isValidTime, isValidTimeZone, monthBounds, zonedClock } from "./time";

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "Authorization, Content-Type",
  "Access-Control-Allow-Methods": "GET, POST, PATCH, DELETE, OPTIONS",
};

function json(body: unknown, status = 200) {
  return NextResponse.json(body, { status, headers: CORS });
}

async function readBody(request: Request) {
  try {
    return (await request.json()) as Record<string, unknown>;
  } catch {
    return {};
  }
}

function str(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

async function authed(request: Request) {
  const user = await userFromAuthorization(request.headers.get("authorization"));
  if (!user) return { error: json({ error: "Sign in again." }, 401) };
  return { user };
}

export function v1Options() {
  return new NextResponse(null, { status: 204, headers: CORS });
}

export async function handleV1(request: Request, segments: string[]) {
  const method = request.method;
  const path = segments.filter(Boolean).join("/");
  const url = new URL(request.url);

  if (path === "auth/register" && method === "POST") return register(request);
  if (path === "auth/login" && method === "POST") return login(request);
  if (path === "auth/logout" && method === "POST") return logout(request);
  if (path === "status" && method === "GET") return json({ integrations: integrationStatus(), themes: THEMES, goals: GOALS, learningStyles: LEARNING_STYLES, difficulties: DIFFICULTIES, mentorModes: MENTOR_MODES });
  if (path === "appearance" && method === "GET") return json({ themes: loadAppearance() });

  const gate = await authed(request);
  if ("error" in gate && gate.error) return gate.error;
  const user = gate.user;

  if (path === "me" && method === "GET") return json({ user: await publicUser(user) });
  if (path === "me" && method === "PATCH") return patchMe(user, request);
  if (path === "me/password" && method === "POST") return changePassword(user, request);
  if (path === "me/delete" && method === "POST") return removeAccount(user, request);
  if (path === "me/export" && method === "GET") return json(await exportUserData(user.id));
  if (path === "me/onboarding" && method === "POST") return onboard(user, request);

  if (path === "today" && method === "GET") return today(user, url.searchParams.get("date") || "");
  if (path === "archive" && method === "GET") return archive(user, url.searchParams.get("month") || "");
  if (path === "themes" && method === "GET") {
    const themes = arrangeLibrary([...THEMES], (theme) => (user.profile.interests.includes(theme.id) ? 1 : 0));
    return json({ themes: themes.map((theme) => ({ ...theme, forYou: user.profile.interests.includes(theme.id) })) });
  }
  if (path === "cases" && method === "GET") return cases();

  if (path === "thinkers" && method === "GET") {
    const follows = new Set(await listFollows(user.id));
    const favourites = new Set(user.profile.favouriteThinkers);
    const thinkers = arrangeLibrary(await listThinkers(url.searchParams.get("q") || undefined), (thinker) =>
      (favourites.has(thinker.slug) || follows.has(thinker.id) ? 2 : 0) + (interestMatch(user.profile.interests, thinker.domains) ? 1 : 0),
    );
    return json({ thinkers });
  }
  if (path.startsWith("thinkers/") && method === "GET") return thinker(user, path.slice("thinkers/".length));
  if (path.startsWith("thinkers/") && path.endsWith("/follow") && method === "POST") return follow(user, path.split("/")[1] || "", request);

  if (path === "models" && method === "GET") return json({ models: await listModels(url.searchParams.get("q") || undefined) });
  if (path.startsWith("models/") && path.endsWith("/exercise") && method === "POST") return exercise(user, path.split("/")[1] || "", request);
  if (path.startsWith("models/") && method === "GET") return model(user, path.slice("models/".length));

  if (path === "books" && method === "GET") {
    const books = arrangeLibrary(await listBooks(url.searchParams.get("q") || undefined), (book) =>
      (interestMatch(user.profile.interests, book.domains) ? 2 : 0) + (book.difficulty === user.profile.difficulty ? 1 : 0),
    );
    return json({ books });
  }
  if (path.startsWith("books/") && path.endsWith("/progress") && method === "POST") return progress(user, path.split("/")[1] || "", request);
  if (path.startsWith("books/") && method === "GET") return book(path.slice("books/".length));

  if (path === "perspectives" && method === "GET") return json({ perspectives: await listContrasts() });
  if (path.startsWith("perspectives/") && path.endsWith("/conclusion") && method === "POST") return conclusion(user, path.split("/")[1] || "", request);
  if (path.startsWith("perspectives/") && method === "GET") return perspective(user, path.slice("perspectives/".length));

  if (path === "challenges" && method === "GET") {
    const challenges = arrangeLibrary(await listChallenges(), (item) => (interestMatch(user.profile.interests, item.themes) ? 1 : 0));
    return json({ challenges });
  }
  if (path.startsWith("challenges/") && method === "GET") return challenge(user, path.slice("challenges/".length));
  if (path.startsWith("challenges/") && method === "POST") return answerChallenge(user, path.slice("challenges/".length), request);

  if (path === "bookmarks" && method === "GET") return json({ bookmarks: await listBookmarks(user.id) });
  if (path === "bookmarks" && method === "POST") return bookmark(user, request);

  if (path === "journal" && method === "GET") return json({ entries: await searchJournal(user.id, url.searchParams.get("q") || "") });
  if (path === "journal" && method === "POST") return writeJournal(user, request, null);
  if (path.startsWith("journal/") && path.endsWith("/voice") && method === "GET") return voice(user, path.split("/")[1] || "");
  if (path.startsWith("journal/") && path.endsWith("/voice") && method === "POST") return saveVoice(user, path.split("/")[1] || "", request);
  if (path.startsWith("journal/") && method === "GET") return oneJournal(user, path.slice("journal/".length));
  if (path.startsWith("journal/") && method === "PATCH") return writeJournal(user, request, path.slice("journal/".length));
  if (path.startsWith("journal/") && method === "DELETE") {
    await deleteJournal(user.id, path.slice("journal/".length));
    return json({ ok: true });
  }

  if (path === "mentor" && method === "GET") return json({ threads: await listThreads(user.id), modes: MENTOR_MODES });
  if (path === "mentor" && method === "POST") return mentor(user, request);
  if (path.startsWith("mentor/") && method === "GET") return thread(user, path.slice("mentor/".length));

  if (path === "reviews" && method === "GET") return json({ reviews: await listReviews(user.id) });
  if (path === "reviews" && method === "POST") return review(user, request);
  if (path === "discussion" && method === "GET") {
    return json({ posts: await listDiscussion(url.searchParams.get("thoughtId") || "", user.id, url.searchParams.get("date") || "") });
  }
  if (path === "discussion" && method === "POST") return postDiscussion(user, request);
  if (path.startsWith("discussion/") && path.endsWith("/report") && method === "POST") return reportDiscussion(user, path.split("/")[1] || "", request);
  if (path.startsWith("discussion/") && method === "PATCH") return editDiscussion(user, path.slice("discussion/".length), request);
  if (path.startsWith("discussion/") && method === "DELETE") return removeDiscussion(user, path.slice("discussion/".length));
  if (path === "blocks" && method === "POST") return blockDiscussion(user, request);
  if (path === "notifications" && method === "GET") return json({ notifications: await listNotifications(user.id) });
  if (path === "notifications/read" && method === "POST") return readNotes(user, request);

  if (path === "push/expo" && method === "GET") return json({ tokens: await listExpoPushTokens(user.id) });
  if (path === "push/expo" && method === "POST") return registerPush(user, request);
  if (path === "push/expo" && method === "DELETE") return unregisterPush(user, request);

  return json({ error: "That route is not in the mobile API." }, 404);
}

async function register(request: Request) {
  const body = await readBody(request);
  const parsed = z.object({
    name: z.string().trim().min(2).max(80),
    email: z.string().trim().email().max(160),
    password: z.string().min(10),
  }).safeParse(body);
  if (!parsed.success) return json({ error: parsed.error.issues[0]?.message ?? "Check the form." }, 400);
  const email = parsed.data.email.toLowerCase();
  if (await findUserByEmail(email)) return json({ error: "An account with that email already exists." }, 409);
  const user = await createUser({
    email,
    name: parsed.data.name,
    passwordHash: await hashPassword(parsed.data.password),
    role: roleForEmail(email),
  });
  await recordSignIn(user.id);
  const issued = await issueToken(user.id);
  return json({ token: issued.token, expiresAt: issued.expiresAt, user: await publicUser(user) }, 201);
}

async function login(request: Request) {
  const body = await readBody(request);
  const email = str(body.email).toLowerCase();
  const password = typeof body.password === "string" ? body.password : "";
  if (!email || !password) return json({ error: "Enter your email and password." }, 400);
  if ((await recentLoginFailures(email)) >= 8) return json({ error: "Too many attempts. Wait fifteen minutes, then try again." }, 429);
  const found = await findUserByEmail(email);
  if (!found || !(await verifyPassword(password, found.passwordHash))) {
    await recordLoginFailure(email);
    return json({ error: "That email and password do not match." }, 401);
  }
  const user = await reconcileAdminRole(found);
  await clearLoginFailures(email);
  await recordSignIn(user.id);
  const issued = await issueToken(user.id);
  return json({ token: issued.token, expiresAt: issued.expiresAt, user: await publicUser(user) });
}

async function logout(request: Request) {
  const header = request.headers.get("authorization") || "";
  const token = header.slice(7).trim();
  if (token) await deleteSession(hashToken(token));
  return json({ ok: true });
}

async function patchMe(user: UserRecord, request: Request) {
  const body = await readBody(request);
  const name = str(body.name) || user.name;
  const timezone = str(body.timezone) || user.timezone;
  const deliveryTime = str(body.deliveryTime) || user.deliveryTime;
  const theme = str(body.theme) || user.theme;
  if (name.length < 2) return json({ error: "Name needs at least two characters." }, 400);
  if (!isValidTimeZone(timezone)) return json({ error: "Choose a valid time zone." }, 400);
  if (!isValidTime(deliveryTime)) return json({ error: "Choose a delivery time." }, 400);
  if (!["light", "dark", "system"].includes(theme)) return json({ error: "Theme must be light, dark, or system." }, 400);
  let profile = user.profile;
  if (body.profile && typeof body.profile === "object") {
    const parsed = profileSchema.safeParse({ ...user.profile, ...(body.profile as object) });
    if (!parsed.success) return json({ error: parsed.error.issues[0]?.message ?? "Those preferences could not be saved." }, 400);
    if (!loadAppearance().some((theme) => theme.id === parsed.data.cardTheme)) return json({ error: "That appearance is not in the library." }, 400);
    profile = parsed.data;
  }
  if (str(body.cardTheme)) {
    const cardTheme = str(body.cardTheme);
    if (!loadAppearance().some((theme) => theme.id === cardTheme)) return json({ error: "That appearance is not in the library." }, 400);
    profile = { ...profile, cardTheme };
  }
  const saved = await updateUser(user.id, { name, timezone, deliveryTime, theme, profile });
  return json({ user: await publicUser(saved) });
}

async function onboard(user: UserRecord, request: Request) {
  const body = await readBody(request);
  const timezone = str(body.timezone) || "Asia/Dubai";
  const deliveryTime = str(body.deliveryTime) || "08:00";
  if (!isValidTimeZone(timezone)) return json({ error: "Choose a valid time zone." }, 400);
  if (!isValidTime(deliveryTime)) return json({ error: "Choose a delivery time." }, 400);
  const parsed = profileSchema.safeParse(body.profile ?? {});
  if (!parsed.success) return json({ error: parsed.error.issues[0]?.message ?? "Check the onboarding answers." }, 400);
  const saved = await updateUser(user.id, { timezone, deliveryTime, profile: parsed.data, onboardingComplete: true });
  return json({ user: await publicUser(saved) });
}

async function changePassword(user: UserRecord, request: Request) {
  const body = await readBody(request);
  const next = typeof body.next === "string" ? body.next : "";
  if (next.length < 10) return json({ error: "Use at least 10 characters." }, 400);
  const full = await findUserByEmail(user.email);
  if (!full || !(await verifyPassword(str(body.current), full.passwordHash))) return json({ error: "The current password does not match." }, 400);
  await setPasswordHash(user.id, await hashPassword(next));
  return json({ ok: true });
}

async function removeAccount(user: UserRecord, request: Request) {
  const body = await readBody(request);
  if (str(body.confirm).toLowerCase() !== user.email) return json({ error: "Type your email exactly to delete the account and its data." }, 400);
  await deleteUser(user.id);
  return json({ ok: true });
}

async function today(user: UserRecord, dateRaw: string) {
  const todayDate = zonedClock(user.timezone).localDate;
  const date = /^\d{4}-\d{2}-\d{2}$/.test(dateRaw) ? dateRaw : todayDate;
  if (date > todayDate) return json({ error: "That day has not arrived." }, 404);
  try {
    const daily = await loadDaily(user, date);
    if (!daily) {
      const joined = zonedClock(user.timezone, new Date(user.createdAt)).localDate;
      if (date < joined) return json({ error: "This date is earlier than your membership." }, 404);
      return json({ error: "There is no card for this day." }, 404);
    }
    const theme = themeById(daily.thought.theme);
    const saved = await isBookmarked(user.id, "thought", daily.thought.id);
    return json({
      date,
      dateLabel: formatLongDate(date),
      edition: editionNumber(date),
      saved,
      theme: theme ? { id: theme.id, name: theme.name } : null,
      perspective: daily.perspective,
      question: daily.question,
      angleLabel: daily.angleLabel,
      thought: daily.thought,
    });
  } catch (error) {
    return json({ error: error instanceof Error ? error.message : "The daily thought could not be prepared." }, 500);
  }
}

async function archive(user: UserRecord, monthRaw: string) {
  const todayDate = zonedClock(user.timezone).localDate;
  const month = /^\d{4}-\d{2}$/.test(monthRaw) ? monthRaw : todayDate.slice(0, 7);
  const { start, end } = monthBounds(month);
  const joined = zonedClock(user.timezone, new Date(user.createdAt)).localDate;
  const days = Number(end.slice(-2));
  const dates = Array.from({ length: days }, (_, index) => `${month}-${String(index + 1).padStart(2, "0")}`);
  return json({
    month,
    start,
    joined,
    today: todayDate,
    dates: dates.map((date) => ({ date, open: date >= joined && date <= todayDate })),
  });
}

async function cases() {
  const thoughts = await listThoughts();
  return json({
    cases: thoughts
      .filter((thought) => thought.goDeeper.caseStudy)
      .map((thought) => ({
        slug: thought.slug,
        id: thought.id,
        attribution: thought.attribution,
        text: thought.text,
        theme: thought.theme,
        caseStudy: thought.goDeeper.caseStudy,
      })),
  });
}

async function thinker(user: UserRecord, slug: string) {
  const person = await getThinker(slug);
  if (!person) return json({ error: "That thinker is not on the shelf." }, 404);
  const thoughts = await thoughtsForThinker(slug);
  const follows = await listBookmarks(user.id);
  return json({ thinker: person, thoughts, saved: follows.some((item) => item.contentType === "thinker" && item.contentId === person.id) });
}

async function follow(user: UserRecord, slug: string, request: Request) {
  const person = await getThinker(slug);
  if (!person) return json({ error: "That thinker is not on the shelf." }, 404);
  const body = await readBody(request);
  await followThinker(user.id, person.id, body.follow !== false);
  return json({ ok: true });
}

async function model(user: UserRecord, slug: string) {
  const item = await getModel(slug);
  if (!item) return json({ error: "That model is not on the shelf." }, 404);
  const response = await getModelResponse(user.id, item.id);
  return json({ model: item, response });
}

async function exercise(user: UserRecord, slug: string, request: Request) {
  const item = await getModel(slug);
  if (!item) return json({ error: "That model is not on the shelf." }, 404);
  const body = await readBody(request);
  await saveModelResponse(user.id, item.id, str(body.response));
  return json({ ok: true });
}

async function book(slug: string) {
  const item = await getBook(slug);
  if (!item) return json({ error: "That book is not on the shelf." }, 404);
  return json({ book: item });
}

async function progress(user: UserRecord, slug: string, request: Request) {
  const item = await getBook(slug);
  if (!item) return json({ error: "That book is not on the shelf." }, 404);
  const body = await readBody(request);
  const status = str(body.status) || "want";
  if (!["want", "reading", "finished", "set-aside"].includes(status)) return json({ error: "Unknown reading status." }, 400);
  await setReadingStatus(user.id, item.id, status, str(body.note));
  return json({ ok: true });
}

async function perspective(user: UserRecord, slug: string) {
  const item = await getContrast(slug);
  if (!item) return json({ error: "That perspective is not on the shelf." }, 404);
  const conclusion = await getConclusion(user.id, item.id);
  return json({ perspective: item, conclusion });
}

async function conclusion(user: UserRecord, slug: string, request: Request) {
  const item = await getContrast(slug);
  if (!item) return json({ error: "That perspective is not on the shelf." }, 404);
  const body = await readBody(request);
  await saveConclusion(user.id, item.id, str(body.conclusion));
  return json({ ok: true });
}

async function challenge(user: UserRecord, slug: string) {
  const item = await getChallenge(slug);
  if (!item) return json({ error: "That challenge is not on the shelf." }, 404);
  const latest = await latestChallengeResponse(user.id, item.id);
  return json({ challenge: item, latest });
}

async function answerChallenge(user: UserRecord, slug: string, request: Request) {
  const item = await getChallenge(slug);
  if (!item) return json({ error: "That challenge is not on the shelf." }, 404);
  const body = await readBody(request);
  const id = await saveChallengeResponse({
    userId: user.id,
    challengeId: item.id,
    localDate: zonedClock(user.timezone).localDate,
    choiceId: str(body.choiceId),
    reflection: str(body.reflection),
    revealed: Boolean(body.revealed),
  });
  return json({ id });
}

async function bookmark(user: UserRecord, request: Request) {
  const body = await readBody(request);
  const contentType = str(body.contentType);
  const contentId = str(body.contentId);
  if (!contentType || !contentId) return json({ error: "Say what to save." }, 400);
  const saved = await toggleBookmark(user.id, contentType, contentId);
  return json({ saved });
}

function journalInput(body: Record<string, unknown>, user: UserRecord) {
  const tags = Array.isArray(body.tags)
    ? body.tags.map((tag) => str(tag)).filter(Boolean)
    : str(body.tags).split(",").map((tag) => tag.trim()).filter(Boolean);
  const guided = body.guided && typeof body.guided === "object" ? Object.fromEntries(Object.entries(body.guided as Record<string, unknown>).map(([key, value]) => [key, str(value)])) : {};
  return {
    userId: user.id,
    localDate: str(body.localDate) || zonedClock(user.timezone).localDate,
    thoughtId: str(body.thoughtId),
    questionResponse: str(body.questionResponse),
    observations: str(body.observations),
    applications: str(body.applications),
    actionPoints: str(body.actionPoints),
    tags,
    guided,
  };
}

async function writeJournal(user: UserRecord, request: Request, id: string | null) {
  const body = await readBody(request);
  const saved = await saveJournal({ ...journalInput(body, user), id: id || undefined });
  return json({ entry: saved }, id ? 200 : 201);
}

async function oneJournal(user: UserRecord, id: string) {
  const entry = await getJournal(user.id, id);
  if (!entry) return json({ error: "That note is not in your journal." }, 404);
  return json({ entry });
}

async function voice(user: UserRecord, id: string) {
  const note = await getVoice(user.id, id);
  if (!note) return json({ error: "There is no voice note on this entry." }, 404);
  return json(note);
}

async function saveVoice(user: UserRecord, id: string, request: Request) {
  const entry = await getJournal(user.id, id);
  if (!entry) return json({ error: "That note is not in your journal." }, 404);
  const body = await readBody(request);
  const data = typeof body.data === "string" ? body.data : "";
  if (data.length > 8_000_000) return json({ error: "That recording is too long to store." }, 413);
  await saveJournal({
    id,
    userId: user.id,
    localDate: entry.localDate,
    thoughtId: entry.thoughtId,
    questionResponse: entry.questionResponse,
    observations: entry.observations,
    applications: entry.applications,
    actionPoints: entry.actionPoints,
    tags: entry.tags,
    guided: entry.guided,
    voiceNote: data || null,
    voiceMime: str(body.mime) || "audio/m4a",
  });
  return json({ ok: true, hasVoice: Boolean(data) });
}

async function mentor(user: UserRecord, request: Request) {
  const body = await readBody(request);
  const result = await mentorTurn(user, {
    mode: str(body.mode),
    retain: Boolean(body.retain),
    includeJournal: Boolean(body.includeJournal),
    threadId: str(body.threadId),
    thoughtId: str(body.thoughtId),
    message: str(body.message),
  });
  if (result.status !== 200) return json({ error: result.error }, result.status);
  return json({ reply: result.reply, threadId: result.threadId, mode: result.mode });
}

async function thread(user: UserRecord, id: string) {
  const item = await getThread(user.id, id);
  if (!item) return json({ error: "That conversation was not kept." }, 404);
  return json({ thread: item, messages: await listMessages(id) });
}

async function review(user: UserRecord, request: Request) {
  const body = await readBody(request);
  const period = str(body.period) === "month" ? "month" : "week";
  try {
    const periodKey = period === "month" ? await writeMonthlyReview(user, str(body.periodKey) || undefined) : await writeWeeklyReview(user, str(body.periodKey) || undefined);
    return json({ period, periodKey });
  } catch (error) {
    return json({ error: error instanceof Error ? error.message : "The review could not be written." }, 400);
  }
}

async function readNotes(user: UserRecord, request: Request) {
  const body = await readBody(request);
  const id = str(body.id);
  if (id) await markNotificationRead(user.id, id);
  else await markAllRead(user.id);
  return json({ ok: true });
}

async function registerPush(user: UserRecord, request: Request) {
  const body = await readBody(request);
  const token = str(body.token);
  if (!token.startsWith("ExponentPushToken[") && !token.startsWith("ExpoPushToken[")) {
    return json({ error: "That is not an Expo push token." }, 400);
  }
  await saveExpoPushToken(user.id, token, str(body.platform) || "unknown");
  const profile = parseProfile({ ...user.profile, notifications: { ...user.profile.notifications, push: true } });
  await updateUser(user.id, { profile });
  return json({ ok: true });
}

async function postDiscussion(user: UserRecord, request: Request) {
  const body = await readBody(request);
  const result = await addDiscussionPost({ userId: user.id, thoughtId: str(body.thoughtId), localDate: str(body.localDate), body: str(body.body) });
  if ("error" in result) return json(result, result.error?.includes("hour") ? 429 : 400);
  return json({ posts: await listDiscussion(str(body.thoughtId), user.id, str(body.localDate)) });
}

async function editDiscussion(user: UserRecord, id: string, request: Request) {
  const body = await readBody(request);
  const result = await editDiscussionPost(user.id, id, str(body.body), user.role === "admin");
  if ("error" in result) return json(result, 400);
  return json(result);
}

async function removeDiscussion(user: UserRecord, id: string) {
  const result = await deleteDiscussionPost(user.id, id, user.role === "admin");
  if ("error" in result) return json(result, 400);
  return json(result);
}

async function reportDiscussion(user: UserRecord, id: string, request: Request) {
  const body = await readBody(request);
  const result = await reportDiscussionPost(user.id, id, str(body.reason));
  if ("error" in result) return json(result, 400);
  return json(result);
}

async function blockDiscussion(user: UserRecord, request: Request) {
  const body = await readBody(request);
  const result = await blockMember(user.id, str(body.userId));
  if ("error" in result) return json(result, 400);
  return json(result);
}

async function unregisterPush(user: UserRecord, request: Request) {
  const body = await readBody(request);
  const token = str(body.token);
  if (token) await deleteExpoPushToken(user.id, token);
  return json({ ok: true });
}
