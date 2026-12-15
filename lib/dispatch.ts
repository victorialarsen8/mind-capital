import { integrationStatus } from "./config";
import { sendMail } from "./email";
import { sendExpoPush } from "./expo-push";
import { sendPush, thoughtNotification } from "./push";
import { ensureAssignment } from "./daily";
import { getThought, insertNotification, listJournal, listUsersForDispatch } from "./store";
import { isoWeekKey, timeReached, weekdayOf, zonedClock } from "./time";

const COPY = {
  thought: "Your Thought of the Day is ready",
  reflection: "Your daily reflection awaits",
  weekly: "Your weekly intellectual review is available",
  model: "Explore today's mental model",
  revisit: "Revisit an interesting previous reflection",
} as const;

async function deliver(input: {
  userId: string;
  email: string;
  kind: keyof typeof COPY;
  body: string;
  href: string;
  dedupeKey: string;
  emailOn: boolean;
  pushOn: boolean;
  pushTitle?: string;
  pushBody?: string;
}) {
  const title = COPY[input.kind];
  const created = await insertNotification({
    userId: input.userId,
    kind: input.kind,
    title,
    body: input.body,
    href: input.href,
    dedupeKey: input.dedupeKey,
    delivery: { inApp: true },
  });
  if (!created) return;
  const push = input.pushOn
    ? await sendPush(input.userId, { title: input.pushTitle || title, body: input.pushBody || input.body, href: input.href })
    : { status: "skipped" as const, detail: "Push is turned off." };
  const expo = input.pushOn ? await sendExpoPush(input.userId, { title: input.pushTitle || title, body: input.pushBody || input.body, href: input.href }) : { status: "skipped" as const, detail: "Push is turned off." };
  const mail = input.emailOn
    ? await sendMail({
        to: input.email,
        subject: title,
        text: `${input.body}\n\n${integrationStatus().appUrl}${input.href}\n\nMind Capital\nThink deeper. Lead better. See differently.`,
      })
    : { status: "skipped" as const, detail: "Email is turned off." };
  return { push, expo, mail };
}

export async function dispatchNotifications(granularity: "minute" | "hour" | "day", now = new Date()) {
  const users = await listUsersForDispatch();
  let created = 0;
  for (const user of users) {
    const clock = zonedClock(user.timezone, now);
    const prefs = user.profile.notifications;
    const due = (time: string) => timeReached(clock.hhmm, time, granularity);
    if (prefs.thoughtOfDay && due(user.deliveryTime)) {
      const assignment = await ensureAssignment(user, clock.localDate);
      const thought = assignment ? await getThought(assignment.thoughtId) : null;
      const quote = thought ? thoughtNotification(thought.text, thought.attribution || "") : null;
      const morning = user.profile.deliveryChoice === "notification" || user.profile.deliveryChoice === "both";
      await deliver({
        userId: user.id,
        email: user.email,
        kind: "thought",
        body: thought ? `${thought.subtopic}. ${clock.localDate}.` : clock.localDate,
        href: "/today",
        dedupeKey: `thought:${clock.localDate}`,
        emailOn: prefs.email,
        pushOn: Boolean(quote) && morning && prefs.push,
        pushTitle: quote?.title,
        pushBody: quote?.body,
      });
      created += 1;
    }
    if (prefs.reflection && due(user.profile.reflectionTime)) {
      await deliver({
        userId: user.id,
        email: user.email,
        kind: "reflection",
        body: "The question from today's thought is there when you want it.",
        href: "/journal",
        dedupeKey: `reflection:${clock.localDate}`,
        emailOn: prefs.email,
        pushOn: prefs.push,
      });
      created += 1;
    }
    const weekday = weekdayOf(clock.localDate);
    if (prefs.weeklyReview && weekday === "Sun" && due(user.deliveryTime)) {
      await deliver({
        userId: user.id,
        email: user.email,
        kind: "weekly",
        body: isoWeekKey(clock.localDate),
        href: "/reviews",
        dedupeKey: `weekly:${isoWeekKey(clock.localDate)}`,
        emailOn: prefs.email,
        pushOn: prefs.push,
      });
      created += 1;
    }
    if (prefs.mentalModel && weekday === "Wed" && due(user.deliveryTime)) {
      await deliver({
        userId: user.id,
        email: user.email,
        kind: "model",
        body: "One model from the library, when you want a tool rather than a thought.",
        href: "/models",
        dedupeKey: `model:${isoWeekKey(clock.localDate)}`,
        emailOn: prefs.email,
        pushOn: prefs.push,
      });
      created += 1;
    }
    if (prefs.revisit && weekday === "Fri" && due(user.deliveryTime)) {
      const entries = await listJournal(user.id);
      const older = entries.find((entry) => entry.localDate && entry.localDate < clock.localDate);
      if (older) {
        await deliver({
          userId: user.id,
          email: user.email,
          kind: "revisit",
          body: older.localDate ? `A note from ${older.localDate} is still in your journal.` : "An earlier note is still in your journal.",
          href: `/journal/${older.id}`,
          dedupeKey: `revisit:${isoWeekKey(clock.localDate)}`,
          emailOn: prefs.email,
          pushOn: prefs.push,
        });
        created += 1;
      }
    }
  }
  return { users: users.length, considered: created, granularity };
}
