import { completeChat, mentorSystemPrompt, type ChatMessage } from "./llm";
import {
  addMessage,
  countRecentMentorMessages,
  createThread,
  getThread,
  getThought,
  listJournal,
  listMessages,
  setThreadRetention,
  type UserRecord,
} from "./store";
import { mentorMode } from "./themes";

export async function mentorTurn(user: UserRecord, body: {
  mode?: string;
  retain?: boolean;
  includeJournal?: boolean;
  threadId?: string;
  thoughtId?: string;
  message?: string;
}) {
  if ((await countRecentMentorMessages(user.id)) > 30) {
    return { status: 429, error: "You have sent thirty messages in the last hour. The desk will wait." };
  }
  const message = body.message?.trim();
  if (!message) return { status: 400, error: "Write a point before sending." };
  const mode = mentorMode(body.mode || "explain").id;
  const thought = body.thoughtId ? await getThought(body.thoughtId) : null;
  const profileSummary = [
    user.profile.professionalBackground && `Work: ${user.profile.professionalBackground}`,
    user.profile.businessAmbition && `Business ambition: ${user.profile.businessAmbition}`,
    user.profile.personalAmbition && `Personal ambition: ${user.profile.personalAmbition}`,
    user.profile.goals.length ? `Goals: ${user.profile.goals.join(", ")}` : "",
  ].filter(Boolean).join("\n");
  let journalNote = "";
  if (body.includeJournal && thought) {
    const entry = (await listJournal(user.id)).find((item) => item.thoughtId === thought.id);
    if (entry) journalNote = `\n\nThe reader explicitly chose to include this private journal note:\n${entry.questionResponse}\n${entry.observations}`;
  }
  const system = mentorSystemPrompt({
    mode,
    thought: {
      text: thought?.text || "No daily thought was attached. Discuss the reader's question on its own terms.",
      attribution: thought?.attribution || "",
      sourceDetail: thought?.sourceDetail || "",
      perspective: thought?.perspective || "",
      question: thought?.question || "",
      quoteType: thought?.quoteType || "original_observation",
    },
    profileSummary,
  });
  let threadId = body.threadId || "";
  const retain = Boolean(body.retain);
  if (retain) {
    const existing = threadId ? await getThread(user.id, threadId) : null;
    if (!existing) {
      threadId = await createThread({
        userId: user.id,
        thoughtId: thought?.id || "",
        mode,
        retain: true,
        title: thought ? thought.text.slice(0, 80) : mentorMode(mode).label,
      });
    } else if (!existing.retain) {
      await setThreadRetention(user.id, existing.id, true);
    }
  }
  const history: ChatMessage[] = [{ role: "system", content: system }];
  if (retain && threadId) {
    const prior = await listMessages(threadId);
    for (const item of prior.slice(-16)) {
      if (item.role === "user" || item.role === "assistant") history.push({ role: item.role, content: item.content });
    }
  }
  history.push({ role: "user", content: `${message}${journalNote}` });
  const result = await completeChat(history);
  if (!result.ok) return { status: 503, error: result.error };
  if (retain && threadId) {
    await addMessage(threadId, "user", message);
    await addMessage(threadId, "assistant", result.content);
  }
  return { status: 200, reply: result.content, threadId: retain ? threadId : "", mode };
}
