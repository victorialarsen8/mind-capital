import { notFound } from "next/navigation";
import { MentorStudio } from "@/components/mentor-studio";
import { integrationStatus } from "@/lib/config";
import { requireUser } from "@/lib/guard";
import { getThread, getThought, listMessages } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function ThreadPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  const { id } = await params;
  const thread = await getThread(user.id, id);
  if (!thread || !thread.retain) notFound();
  const messages = await listMessages(thread.id);
  const thought = thread.thoughtId ? await getThought(thread.thoughtId) : null;
  return (
    <div className="page">
      <p className="kicker">Remembered thread</p>
      <h1 className="serif" style={{ fontSize: "2.4rem", marginTop: 0 }}>{thread.title || "Conversation"}</h1>
      <div className="stack" style={{ marginBottom: "1rem" }}>
        {messages.map((message, index) => (
          <div key={`${message.createdAt}-${index}`} className={`bubble ${message.role === "user" ? "user" : ""}`}>
            <p className="kicker">{message.role === "user" ? "You" : "Mentor"}</p>
            <p style={{ whiteSpace: "pre-wrap", margin: 0 }}>{message.content}</p>
          </div>
        ))}
      </div>
      <MentorStudio configured={integrationStatus().llm} thoughtId={thread.thoughtId} thoughtTitle={thought?.text || ""} journalExcerpt="" initialThreadId={thread.id} initialRetain />
    </div>
  );
}
