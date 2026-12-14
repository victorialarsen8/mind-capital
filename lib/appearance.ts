import fs from "fs";
import path from "path";
import { z } from "zod";

const tokensSchema = z.object({
  page: z.string(),
  pageEnd: z.string(),
  ink: z.string(),
  muted: z.string(),
  cardFront: z.string(),
  cardFrontInk: z.string(),
  cardFrontMuted: z.string(),
  cardBack: z.string(),
  cardBackInk: z.string(),
  cardBackMuted: z.string(),
  accent: z.string(),
  line: z.string(),
});

const themeSchema = z.object({
  id: z.string().trim().min(1),
  name: z.string().trim().min(1),
  group: z.enum(["signature", "colour"]),
  description: z.string(),
  ornament: z.enum(["gold-rule", "greek-key", "brass-rule", "hairline", "none"]),
  artwork: z.string().nullable(),
  serif: z.string(),
  sans: z.string(),
  light: tokensSchema,
  dark: tokensSchema,
});

export type AppearanceTheme = z.infer<typeof themeSchema>;
export type AppearanceTokens = z.infer<typeof tokensSchema>;

let cache: { mtimeMs: number; themes: AppearanceTheme[] } | null = null;

export function loadAppearance(): AppearanceTheme[] {
  const file = path.join(process.cwd(), "content", "appearance.json");
  const stat = fs.statSync(file);
  if (cache && cache.mtimeMs === stat.mtimeMs) return cache.themes;
  const parsed = z.object({ themes: z.array(themeSchema).min(1) }).parse(JSON.parse(fs.readFileSync(file, "utf8")));
  cache = { mtimeMs: stat.mtimeMs, themes: parsed.themes };
  return parsed.themes;
}

export function appearanceIds() {
  return loadAppearance().map((theme) => theme.id);
}

export function appearanceById(id: string) {
  const themes = loadAppearance();
  return themes.find((theme) => theme.id === id) ?? themes[0];
}

export function tokenStyle(tokens: AppearanceTokens): Record<string, string> {
  return {
    "--card-page": tokens.page,
    "--card-page-end": tokens.pageEnd,
    "--card-ink": tokens.ink,
    "--card-muted": tokens.muted,
    "--card-front": tokens.cardFront,
    "--card-front-ink": tokens.cardFrontInk,
    "--card-front-muted": tokens.cardFrontMuted,
    "--card-back": tokens.cardBack,
    "--card-back-ink": tokens.cardBackInk,
    "--card-back-muted": tokens.cardBackMuted,
    "--card-accent": tokens.accent,
    "--card-line": tokens.line,
  };
}
