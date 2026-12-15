import { z } from "zod";
import { DIFFICULTIES, GOALS, LEARNING_STYLES, THEME_IDS } from "./themes";

export const notificationDefaults = {
  thoughtOfDay: true,
  reflection: true,
  weeklyReview: true,
  mentalModel: false,
  revisit: false,
  email: false,
  push: false,
};

export const profileSchema = z.object({
  professionalBackground: z.string().trim().max(2000).default(""),
  personalAmbition: z.string().trim().max(2000).default(""),
  businessAmbition: z.string().trim().max(2000).default(""),
  interests: z.array(z.enum(THEME_IDS)).default([]),
  learningStyle: z.enum(LEARNING_STYLES.map((item) => item.id) as [string, ...string[]]).default("reading"),
  areasToImprove: z.array(z.string().trim().min(1).max(80)).max(12).default([]),
  goals: z.array(z.enum(GOALS.map((item) => item.id) as [string, ...string[]])).default([]),
  difficulty: z.enum(DIFFICULTIES.map((item) => item.id) as [string, ...string[]]).default("intermediate"),
  favouriteThinkers: z.array(z.string().trim().min(1).max(80)).max(20).default([]),
  dailyReadingMinutes: z.number().int().min(5).max(180).default(20),
  notifications: z
    .object({
      thoughtOfDay: z.boolean().default(true),
      reflection: z.boolean().default(true),
      weeklyReview: z.boolean().default(true),
      mentalModel: z.boolean().default(false),
      revisit: z.boolean().default(false),
      email: z.boolean().default(false),
      push: z.boolean().default(false),
    })
    .default(notificationDefaults),
  reflectionTime: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/).default("20:00"),
  allowJournalInReviews: z.boolean().default(false),
  cardTheme: z.string().trim().min(1).max(80).default("private-invitation"),
  deliveryChoice: z.enum(["notification", "widget", "both", "none"]).default("notification"),
  fontStyle: z.enum(["classic", "modern", "clean"]).default("classic"),
  textSize: z.enum(["small", "standard", "large"]).default("standard"),
  cardFinish: z.enum(["gold", "line", "none"]).default("gold"),
  cardBackground: z.enum(["default", "own"]).default("default"),
});

export type Profile = z.infer<typeof profileSchema>;

export function defaultProfile(): Profile {
  return profileSchema.parse({});
}

export function parseProfile(raw: unknown): Profile {
  if (typeof raw === "string") {
    try {
      return profileSchema.parse(JSON.parse(raw));
    } catch {
      return defaultProfile();
    }
  }
  const parsed = profileSchema.safeParse(raw ?? {});
  return parsed.success ? parsed.data : defaultProfile();
}
