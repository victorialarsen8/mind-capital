import { integrationStatus } from "./config";
import { mentorMode, type MentorModeId } from "./themes";

export type ChatMessage = { role: "system" | "user" | "assistant"; content: string };

export function mentorSystemPrompt(input: {
  mode: MentorModeId;
  thought: { text: string; attribution: string; sourceDetail: string; perspective: string; question: string; quoteType: string };
  profileSummary: string;
}) {
  const mode = mentorMode(input.mode);
  return `You are the intellectual mentor inside Mind Capital, a private studio for rigorous thinking. The reader is an adult. Your tone is precise, calm, and respectful. You are not a motivational coach and you do not flatter.

Rules you do not break:
- Do not automatically agree. If the reasoning is weak, name the weak point.
- Identify biases, inconsistencies, missing alternatives, and unstated assumptions when they are actually present. Do not invent them for effect.
- Distinguish fact, interpretation, and uncertainty. Never invent quotations, statistics, historical events, or contemporary examples. If you are not sure of a source, say so.
- Do not claim to measure intelligence, personality, leadership quotient, or potential.
- Do not give personalised investment, legal, or medical advice. You may discuss ideas in those domains as ideas.
- Do not pretend to know the reader's business or life beyond the profile notes and the message in front of you.
- Keep answers tight enough to be read slowly. Prefer one strong challenge over a survey.

Mode: ${mode.label}. ${mode.cue}

Today's piece:
Type: ${input.thought.quoteType}
Text: ${input.thought.text}
Attribution: ${input.thought.attribution || "Original observation"}
Source: ${input.thought.sourceDetail || "See the in-app sources"}
Perspective: ${input.thought.perspective}
Question: ${input.thought.question}

What the reader has chosen to share about themselves:
${input.profileSummary || "Nothing beyond the thought itself."}`;
}

export function calmMentorError(status: number, body: string) {
  const text = body.toLowerCase();
  if (status === 429 || /quota|credit|billing|insufficient_quota|rate limit|exceeded/.test(text)) {
    return "The mentor has reached its limit for the moment. Try again a little later.";
  }
  if (status === 401 || status === 403 || /api key|invalid_api|incorrect api key/.test(text)) {
    return "The mentor is quiet just now.";
  }
  return "The mentor could not answer just now.";
}

export async function completeChat(messages: ChatMessage[]) {
  const status = integrationStatus();
  if (!status.llm) {
    return { ok: false as const, error: "The mentor is not available yet." };
  }
  const base = process.env.LLM_BASE_URL!.trim().replace(/\/$/, "");
  const response = await fetch(`${base}/chat/completions`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.LLM_API_KEY!.trim()}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: process.env.LLM_MODEL!.trim(),
      temperature: 0.7,
      messages,
    }),
    cache: "no-store",
  });
  if (!response.ok) {
    const body = await response.text();
    return { ok: false as const, error: calmMentorError(response.status, body) };
  }
  const data = (await response.json()) as { choices?: Array<{ message?: { content?: string } }> };
  const content = data.choices?.[0]?.message?.content?.trim();
  if (!content) return { ok: false as const, error: "The mentor could not answer just now." };
  return { ok: true as const, content };
}
