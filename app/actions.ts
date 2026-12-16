"use server";

import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { z } from "zod";
import type { ActionState } from "@/lib/action-state";
import { adminAccess } from "@/lib/admin";
import { loadAppearance } from "@/lib/appearance";
import { deleteDiscussionPost, hideDiscussionPost } from "@/lib/discussion";
import { roleForEmail } from "@/lib/config";
import { thoughtSchema } from "@/lib/content-schema";
import { importLibrary } from "@/lib/boot";
import { hashPassword, verifyPassword } from "@/lib/password";
import { profileSchema } from "@/lib/profile";
import { writeMonthlyReview, writeWeeklyReview } from "@/lib/review-service";
import { closeSession, getCurrentUser, openSession } from "@/lib/session";
import { isValidTime, isValidTimeZone, zonedClock } from "@/lib/time";
import {
  addToReadingList,
  clearLoginFailures,
  createCollection,
  createReadingList,
  createUser,
  deleteJournal,
  deleteThought,
  deleteUser,
  findUserByEmail,
  followThinker,
  getChallenge,
  latestChallengeResponse,
  markAllRead,
  markNotificationRead,
  moveBookmark,
  recentLoginFailures,
  recordLoginFailure,
  recordSignIn,
  reconcileAdminRole,
  saveChallengeResponse,
  saveConclusion,
  saveJournal,
  saveModelResponse,
  setPasswordHash,
  setReadingStatus,
  toggleBookmark,
  updateUser,
  upsertThoughts,
} from "@/lib/store";

async function originError() {
  const h = await headers();
  const origin = h.get("origin");
  const host = h.get("x-forwarded-host") || h.get("host");
  if (!origin || !host) return null;
  try {
    if (new URL(origin).host !== host) return "This form was submitted from another site.";
  } catch {
    return "This form was submitted from another site.";
  }
  return null;
}

async function actor() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  return user;
}

function profileFromForm(formData: FormData, push = false) {
  return profileSchema.safeParse({
    professionalBackground: formData.get("professionalBackground") || "",
    personalAmbition: formData.get("personalAmbition") || "",
    businessAmbition: formData.get("businessAmbition") || "",
    interests: formData.getAll("interests"),
    learningStyle: formData.get("learningStyle") || "reading",
    areasToImprove: String(formData.get("areasToImprove") || "").split(",").map((item) => item.trim()).filter(Boolean),
    goals: formData.getAll("goals"),
    difficulty: formData.get("difficulty") || "intermediate",
    favouriteThinkers: formData.getAll("favouriteThinkers"),
    dailyReadingMinutes: Number(formData.get("dailyReadingMinutes") || 20),
    reflectionTime: formData.get("reflectionTime") || "20:00",
    allowJournalInReviews: formData.get("allowJournalInReviews") === "on",
    cardTheme: String(formData.get("cardTheme") || "private-invitation"),
    deliveryChoice: String(formData.get("deliveryChoice") || "notification"),
    fontStyle: String(formData.get("fontStyle") || "classic"),
    textSize: String(formData.get("textSize") || "standard"),
    cardFinish: String(formData.get("cardFinish") || "gold"),
    cardBackground: String(formData.get("cardBackground") || "default"),
    notifications: {
      thoughtOfDay: formData.get("thoughtOfDay") === "on",
      reflection: formData.get("reflection") === "on",
      weeklyReview: formData.get("weeklyReview") === "on",
      mentalModel: formData.get("mentalModel") === "on",
      revisit: formData.get("revisit") === "on",
      email: formData.get("emailNotes") === "on",
      push,
    },
  });
}

export async function registerAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const blocked = await originError();
  if (blocked) return { error: blocked };
  const parsed = z.object({
    name: z.string().trim().min(2, "Add the name you want on the journal.").max(80),
    email: z.string().trim().email("Enter a valid email address.").max(160),
    password: z.string().min(10, "Use at least 10 characters."),
  }).safeParse({ name: formData.get("name"), email: formData.get("email"), password: formData.get("password") });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Check the form." };
  const email = parsed.data.email.toLowerCase();
  if (await findUserByEmail(email)) return { error: "An account with that email already exists. Sign in instead." };
  const user = await createUser({
    email,
    name: parsed.data.name,
    passwordHash: await hashPassword(parsed.data.password),
    role: roleForEmail(email),
  });
  await recordSignIn(user.id);
  await openSession(user.id);
  redirect("/onboarding");
}

export async function loginAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const blocked = await originError();
  if (blocked) return { error: blocked };
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  if (!email || !password) return { error: "Enter your email and password." };
  if ((await recentLoginFailures(email)) >= 8) return { error: "Too many attempts. Wait fifteen minutes, then try again." };
  const found = await findUserByEmail(email);
  if (!found || !(await verifyPassword(password, found.passwordHash))) {
    await recordLoginFailure(email);
    return { error: "That email and password do not match." };
  }
  const user = await reconcileAdminRole(found);
  await clearLoginFailures(email);
  await recordSignIn(user.id);
  await openSession(user.id);
  redirect(user.onboardingComplete ? "/today" : "/onboarding");
}

export async function logoutAction() {
  await closeSession();
  redirect("/login");
}

export async function onboardingAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const user = await actor();
  const blocked = await originError();
  if (blocked) return { error: blocked };
  const timezone = String(formData.get("timezone") || "Asia/Dubai");
  const deliveryTime = String(formData.get("deliveryTime") || "08:00");
  if (!isValidTimeZone(timezone)) return { error: "Choose a valid time zone." };
  if (!isValidTime(deliveryTime)) return { error: "Choose a delivery time." };
  const profile = profileFromForm(formData);
  if (!profile.success) return { error: profile.error.issues[0]?.message ?? "Check the onboarding answers." };
  if (!loadAppearance().some((theme) => theme.id === profile.data.cardTheme)) return { error: "That appearance is not in the library." };
  await updateUser(user.id, { timezone, deliveryTime, profile: profile.data, onboardingComplete: true });
  redirect("/today");
}

export async function updateProfileAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const user = await actor();
  const blocked = await originError();
  if (blocked) return { error: blocked };
  const timezone = String(formData.get("timezone") || user.timezone);
  const deliveryTime = String(formData.get("deliveryTime") || user.deliveryTime);
  const name = String(formData.get("name") || user.name).trim();
  if (name.length < 2) return { error: "Name needs at least two characters." };
  if (!isValidTimeZone(timezone)) return { error: "Choose a valid time zone." };
  if (!isValidTime(deliveryTime)) return { error: "Choose a delivery time." };
  const profile = profileFromForm(formData, user.profile.notifications.push);
  if (!profile.success) return { error: profile.error.issues[0]?.message ?? "Those preferences could not be saved." };
  if (!loadAppearance().some((theme) => theme.id === profile.data.cardTheme)) return { error: "That appearance is not in the library." };
  await updateUser(user.id, { name, timezone, deliveryTime, profile: profile.data });
  return { ok: "Preferences saved." };
}

export async function setAppearanceAction(formData: FormData) {
  const user = await actor();
  const cardTheme = String(formData.get("cardTheme") || user.profile.cardTheme);
  const fontStyle = String(formData.get("fontStyle") || user.profile.fontStyle);
  const textSize = String(formData.get("textSize") || user.profile.textSize);
  const cardFinish = String(formData.get("cardFinish") || user.profile.cardFinish);
  const cardBackground = String(formData.get("cardBackground") || user.profile.cardBackground);
  if (!loadAppearance().some((theme) => theme.id === cardTheme)) return;
  const parsed = profileSchema.safeParse({ ...user.profile, cardTheme, fontStyle, textSize, cardFinish, cardBackground });
  if (!parsed.success) return;
  await updateUser(user.id, { profile: parsed.data });
  redirect("/today");
}

export async function hideDiscussionAction(formData: FormData) {
  const user = await actor();
  if (adminAccess(user.role) === "missing") notFound();
  await hideDiscussionPost(String(formData.get("id") || ""));
  redirect("/admin/desk");
}

export async function removeDiscussionAction(formData: FormData) {
  const user = await actor();
  if (adminAccess(user.role) === "missing") notFound();
  await deleteDiscussionPost(user.id, String(formData.get("id") || ""), true);
  redirect("/admin/desk");
}

export async function setThemeAction(formData: FormData) {
  const user = await getCurrentUser();
  if (!user) return;
  const theme = String(formData.get("theme") || "system");
  if (!["light", "dark", "system"].includes(theme)) return;
  await updateUser(user.id, { theme });
}

export async function saveJournalAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const user = await actor();
  const blocked = await originError();
  if (blocked) return { error: blocked };
  const voiceField = formData.get("voiceNote");
  let voiceNote: string | null | undefined;
  let voiceMime: string | null | undefined;
  if (typeof voiceField === "string") {
    if (!voiceField) {
      voiceNote = null;
      voiceMime = null;
    } else if (voiceField.length > 8_000_000) {
      return { error: "That voice note is too large. Keep it under a few minutes." };
    } else {
      voiceNote = voiceField;
      voiceMime = String(formData.get("voiceMime") || "audio/webm");
    }
  }
  const saved = await saveJournal({
    id: String(formData.get("id") || "") || undefined,
    userId: user.id,
    localDate: String(formData.get("localDate") || zonedClock(user.timezone).localDate),
    thoughtId: String(formData.get("thoughtId") || ""),
    questionResponse: String(formData.get("questionResponse") || ""),
    observations: String(formData.get("observations") || ""),
    applications: String(formData.get("applications") || ""),
    actionPoints: String(formData.get("actionPoints") || ""),
    tags: String(formData.get("tags") || "").split(",").map((tag) => tag.trim().toLowerCase()).filter(Boolean),
    guided: {
      assumption: String(formData.get("assumption") || ""),
      experience: String(formData.get("experience") || ""),
      business: String(formData.get("business") || ""),
      disagree: String(formData.get("disagree") || ""),
      reconsider: String(formData.get("reconsider") || ""),
      action: String(formData.get("action") || ""),
    },
    voiceNote,
    voiceMime,
  });
  redirect(`/journal/${saved.id}?saved=1`);
}

export async function deleteJournalAction(formData: FormData) {
  const user = await actor();
  await deleteJournal(user.id, String(formData.get("id") || ""));
  redirect("/journal");
}

export async function bookmarkAction(formData: FormData) {
  const user = await actor();
  const type = String(formData.get("contentType") || "");
  const id = String(formData.get("contentId") || "");
  if (!type || !id) return;
  await toggleBookmark(user.id, type, id);
}

export async function createCollectionAction(formData: FormData) {
  const user = await actor();
  const name = String(formData.get("name") || "").trim();
  if (name.length < 2) return;
  await createCollection(user.id, name);
  redirect("/saved");
}

export async function moveBookmarkAction(formData: FormData) {
  const user = await actor();
  const collectionId = String(formData.get("collectionId") || "");
  await moveBookmark(user.id, String(formData.get("bookmarkId") || ""), collectionId || null);
  redirect("/saved");
}

export async function followAction(formData: FormData) {
  const user = await actor();
  await followThinker(user.id, String(formData.get("thinkerId") || ""), formData.get("follow") === "yes");
}

export async function readingAction(formData: FormData) {
  const user = await actor();
  const status = String(formData.get("status") || "to_read");
  if (!["to_read", "reading", "finished", "paused"].includes(status)) return;
  await setReadingStatus(user.id, String(formData.get("bookId") || ""), status, String(formData.get("note") || ""));
}

export async function createListAction(formData: FormData) {
  const user = await actor();
  const name = String(formData.get("name") || "").trim();
  if (name.length < 2) return;
  await createReadingList(user.id, name);
  redirect("/library");
}

export async function addToListAction(formData: FormData) {
  const user = await actor();
  await addToReadingList(String(formData.get("listId") || ""), String(formData.get("bookId") || ""), user.id);
}

export async function modelExerciseAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const user = await actor();
  await saveModelResponse(user.id, String(formData.get("modelId") || ""), String(formData.get("response") || ""));
  return { ok: "Exercise saved on your account." };
}

export async function conclusionAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const user = await actor();
  await saveConclusion(user.id, String(formData.get("contrastId") || ""), String(formData.get("conclusion") || ""));
  return { ok: "Your conclusion is saved. It stays private." };
}

export async function challengeAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const user = await actor();
  const challengeId = String(formData.get("challengeId") || "");
  const challenge = await getChallenge(challengeId);
  if (!challenge) return { error: "That challenge is not in the library." };
  const existing = await latestChallengeResponse(user.id, challengeId);
  const choiceId = String(formData.get("choiceId") || existing?.choiceId || "");
  if (challenge.kind === "case" && !choiceId) return { error: "Choose a path before the consequences are shown." };
  await saveChallengeResponse({
    id: existing?.id,
    userId: user.id,
    challengeId,
    localDate: zonedClock(user.timezone).localDate,
    choiceId,
    reflection: String(formData.get("reflection") || ""),
    revealed: true,
  });
  redirect(`/challenges/${challenge.slug}`);
}

export async function generateReviewAction(formData: FormData) {
  const user = await actor();
  const period = String(formData.get("period") || "weekly");
  const periodKey = String(formData.get("periodKey") || "");
  if (period === "monthly") {
    const key = await writeMonthlyReview(user, periodKey || undefined);
    redirect(`/reviews?period=monthly&key=${key}`);
  }
  const key = await writeWeeklyReview(user, periodKey || undefined);
  redirect(`/reviews?period=weekly&key=${key}`);
}

export async function readNotificationAction(formData: FormData) {
  const user = await actor();
  const id = String(formData.get("id") || "");
  if (id === "all") await markAllRead(user.id);
  else await markNotificationRead(user.id, id);
}

export async function importContentAction() {
  const user = await actor();
  if (adminAccess(user.role) === "missing") notFound();
  await importLibrary();
  redirect("/admin/desk?imported=1");
}

export async function saveThoughtAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const user = await actor();
  if (adminAccess(user.role) === "missing") notFound();
  const parsed = thoughtSchema.safeParse({
    slug: formData.get("slug"),
    theme: formData.get("theme"),
    subtopic: formData.get("subtopic"),
    difficulty: formData.get("difficulty") || "intermediate",
    quoteType: formData.get("quoteType"),
    text: formData.get("text"),
    attribution: formData.get("attribution") || "",
    sourceDetail: formData.get("sourceDetail") || "",
    certainty: formData.get("certainty"),
    perspective: formData.get("perspective"),
    question: formData.get("question"),
    angles: [],
    thinkerSlug: formData.get("thinkerSlug") || "",
    relatedModels: String(formData.get("relatedModels") || "").split(",").map((item) => item.trim()).filter(Boolean),
    verificationStatus: formData.get("verificationStatus") || "needs_review",
    goDeeper: {
      origin: formData.get("origin"),
      aboutThinker: formData.get("aboutThinker"),
      theory: formData.get("theory"),
      businessExample: formData.get("businessExample"),
      personalExample: formData.get("personalExample"),
      caseStudy: formData.get("caseStudy"),
      opposing: formData.get("opposing"),
      limitations: formData.get("limitations"),
      applications: String(formData.get("applications") || "").split("\n").map((item) => item.trim()).filter(Boolean),
      readings: [{ title: String(formData.get("readingTitle") || "Further reading"), author: String(formData.get("readingAuthor") || "See sources"), note: "Added from the editor desk." }],
      sources: [{ label: String(formData.get("sourceLabel") || "Source"), detail: String(formData.get("sourceDetail") || "See the citation.") }],
    },
  });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "The thought could not be saved." };
  await upsertThoughts([parsed.data], "admin");
  redirect(`/thoughts/${parsed.data.slug}`);
}

export async function deleteThoughtAction(formData: FormData) {
  const user = await actor();
  if (adminAccess(user.role) === "missing") notFound();
  await deleteThought(String(formData.get("slug") || ""));
  redirect("/admin/desk");
}

export async function deleteAccountAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const user = await actor();
  const blocked = await originError();
  if (blocked) return { error: blocked };
  if (String(formData.get("confirm") || "").trim().toLowerCase() !== user.email) {
    return { error: "Type your email exactly to delete the account and its data." };
  }
  await deleteUser(user.id);
  await closeSession();
  redirect("/login");
}

export async function changePasswordAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const user = await actor();
  const next = String(formData.get("next") || "");
  if (next.length < 10) return { error: "Use at least 10 characters." };
  const full = await findUserByEmail(user.email);
  if (!full || !(await verifyPassword(String(formData.get("current") || ""), full.passwordHash))) {
    return { error: "The current password does not match." };
  }
  await setPasswordHash(user.id, await hashPassword(next));
  return { ok: "Password updated." };
}
