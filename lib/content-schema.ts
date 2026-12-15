import { z } from "zod";
import { messageWordCount } from "./words";
import { THEME_IDS } from "./themes";

const sourceSchema = z.object({
  label: z.string().trim().min(2),
  detail: z.string().trim().min(2),
  url: z.string().trim().url().optional().or(z.literal("")),
});

const quoteSchema = z.object({
  text: z.string().trim().min(2),
  source: z.string().trim().min(2),
  certainty: z.enum(["verified", "probable", "uncertain", "not_applicable"]),
  quoteType: z.enum(["direct", "paraphrase", "principle", "original_observation"]),
});

export const plainWordsSchema = z.object({
  meaning: z.string().trim().min(40),
  example: z.string().trim().min(12),
});

export const goDeeperSchema = z.object({
  origin: z.string().trim().min(20),
  aboutThinker: z.string().trim().min(20),
  theory: z.string().trim().min(20),
  businessExample: z.string().trim().min(20),
  personalExample: z.string().trim().min(20),
  caseStudy: z.string().trim().min(20),
  opposing: z.string().trim().min(20),
  limitations: z.string().trim().min(20),
  applications: z.array(z.string().trim().min(8)).min(2),
  readings: z
    .array(z.object({ title: z.string().min(2), author: z.string().min(2), note: z.string().min(2) }))
    .min(1),
  sources: z.array(sourceSchema).min(1),
});

export const angleSchema = z.object({
  id: z.string().trim().min(2),
  label: z.string().trim().min(2),
  perspective: z.string().trim().min(12),
  question: z.string().trim().min(8),
});

export const thoughtSchema = z
  .object({
    slug: z.string().trim().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
    theme: z.enum(THEME_IDS),
    subtopic: z.string().trim().min(2),
    difficulty: z.enum(["foundational", "intermediate", "advanced"]).default("intermediate"),
    quoteType: z.enum(["direct", "paraphrase", "principle", "original_observation"]),
    text: z.string().trim().min(8),
    attribution: z.string().trim().default(""),
    sourceDetail: z.string().trim().default(""),
    certainty: z.enum(["verified", "probable", "uncertain", "not_applicable"]),
    perspective: z.string().trim().min(12),
    question: z.string().trim().min(8),
    angles: z.array(angleSchema).default([]),
    goDeeper: goDeeperSchema,
    thinkerSlug: z.string().trim().default(""),
    relatedModels: z.array(z.string()).default([]),
    verificationStatus: z.enum(["verified", "needs_review", "ai_unverified"]).default("verified"),
    plainWords: plainWordsSchema.optional(),
  })
  .superRefine((thought, ctx) => {
    const words = messageWordCount(thought.text, thought.perspective, thought.question);
    if (words > 100) {
      ctx.addIssue({
        code: "custom",
        message: `${thought.slug} is ${words} words. The daily message must stay under 100.`,
        path: ["text"],
      });
    }
    for (const angle of thought.angles) {
      const angleWords = messageWordCount(thought.text, angle.perspective, angle.question);
      if (angleWords > 100) {
        ctx.addIssue({
          code: "custom",
          message: `${thought.slug} angle "${angle.id}" is ${angleWords} words.`,
          path: ["angles"],
        });
      }
    }
    if (thought.quoteType === "direct") {
      if (!thought.attribution || !thought.sourceDetail) {
        ctx.addIssue({
          code: "custom",
          message: `${thought.slug} is marked as a direct quotation but has no attribution or source.`,
          path: ["sourceDetail"],
        });
      }
      if (thought.certainty === "uncertain" || thought.certainty === "not_applicable") {
        ctx.addIssue({
          code: "custom",
          message: `${thought.slug} cannot be a direct quotation with uncertain attribution.`,
          path: ["certainty"],
        });
      }
    }
    if (thought.quoteType === "original_observation" && thought.certainty === "verified" && thought.attribution && thought.attribution !== "Mind Capital") {
      ctx.addIssue({
        code: "custom",
        message: `${thought.slug} is an original observation and should not borrow someone else's verified attribution.`,
        path: ["attribution"],
      });
    }
  });

export const thinkerSchema = z.object({
  slug: z.string().trim().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  name: z.string().trim().min(2),
  epithet: z.string().trim().default(""),
  era: z.string().trim().default(""),
  region: z.string().trim().default(""),
  domains: z.array(z.string()).min(1),
  bio: z.string().trim().min(40),
  background: z.string().trim().min(40),
  principles: z.array(z.string().min(8)).min(2),
  achievements: z.array(z.string().min(8)).min(2),
  failures: z.array(z.string().min(8)).min(1),
  contributions: z.string().trim().min(40),
  quotations: z.array(quoteSchema).min(1),
  books: z.array(z.string().min(2)).min(1),
  criticism: z.string().trim().min(40),
  modernLessons: z.string().trim().min(40),
  sources: z.array(sourceSchema).min(1),
  plainWords: plainWordsSchema.optional(),
});

export const modelSchema = z.object({
  slug: z.string().trim().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  name: z.string().trim().min(2),
  meaning: z.string().trim().min(40),
  whyItMatters: z.string().trim().min(40),
  whenToUse: z.string().trim().min(20),
  whenMisleading: z.string().trim().min(20),
  businessExample: z.string().trim().min(40),
  personalExample: z.string().trim().min(40),
  exercisePrompt: z.string().trim().min(20),
  exerciseSteps: z.array(z.string().min(8)).min(2),
  sources: z.array(sourceSchema).min(1),
  relatedSlugs: z.array(z.string()).default([]),
  plainWords: plainWordsSchema.optional(),
});

export const bookSchema = z.object({
  slug: z.string().trim().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  title: z.string().trim().min(2),
  authors: z.string().trim().min(2),
  year: z.string().trim().min(2),
  publisher: z.string().trim().min(2),
  publisherUrl: z.string().trim().url(),
  domains: z.array(z.string()).min(1),
  difficulty: z.enum(["foundational", "intermediate", "advanced"]),
  summary: z.string().trim().min(80),
  principles: z.array(z.string().min(8)).min(3),
  applications: z.array(z.string().min(8)).min(2),
  critiques: z.string().trim().min(40),
  relatedThinkers: z.array(z.string()).default([]),
  relatedModels: z.array(z.string()).default([]),
  sources: z.array(sourceSchema).min(1),
  plainWords: plainWordsSchema.optional(),
});

export const contrastSchema = z.object({
  slug: z.string().trim().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  title: z.string().trim().min(3),
  sideATitle: z.string().trim().min(2),
  sideABody: z.string().trim().min(40),
  sideAMerits: z.string().trim().min(20),
  sideALimits: z.string().trim().min(20),
  sideBTitle: z.string().trim().min(2),
  sideBBody: z.string().trim().min(40),
  sideBMerits: z.string().trim().min(20),
  sideBLimits: z.string().trim().min(20),
  thinkersA: z.array(z.string()).min(1),
  thinkersB: z.array(z.string()).min(1),
  prompt: z.string().trim().min(20),
  sources: z.array(sourceSchema).min(1),
  plainWords: plainWordsSchema.optional(),
});

const caseOptionSchema = z.object({
  id: z.string().trim().min(2),
  label: z.string().trim().min(8),
  consequences: z.string().trim().min(40),
  alternatives: z.string().trim().min(20),
});

export const challengeSchema = z.object({
  slug: z.string().trim().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  cadence: z.enum(["daily", "weekly", "either"]),
  kind: z.enum(["reflection", "case"]),
  title: z.string().trim().min(4),
  prompt: z.string().trim().min(20),
  body: z.string().trim().default(""),
  options: z.array(caseOptionSchema).default([]),
  themes: z.array(z.string()).default([]),
  plainWords: plainWordsSchema.optional(),
}).superRefine((challenge, ctx) => {
  if (challenge.kind === "case" && challenge.options.length < 2) {
    ctx.addIssue({ code: "custom", message: `${challenge.slug} needs at least two decision paths.`, path: ["options"] });
  }
  if (challenge.kind === "case" && challenge.body.length < 40) {
    ctx.addIssue({ code: "custom", message: `${challenge.slug} needs a case narrative.`, path: ["body"] });
  }
});

export type ThoughtInput = z.infer<typeof thoughtSchema>;
export type ThinkerInput = z.infer<typeof thinkerSchema>;
export type ModelInput = z.infer<typeof modelSchema>;
export type BookInput = z.infer<typeof bookSchema>;
export type ContrastInput = z.infer<typeof contrastSchema>;
export type ChallengeInput = z.infer<typeof challengeSchema>;

export function formatZodError(error: z.ZodError) {
  return error.issues.map((issue) => `${issue.path.join(".") || "content"}: ${issue.message}`).join("\n");
}
