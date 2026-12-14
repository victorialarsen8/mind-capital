import { MentorStudio } from "@/components/mentor-studio";
import { PageTitle } from "@/components/bits";
import { integrationStatus } from "@/lib/config";
import { requireUser } from "@/lib/guard";
import { getThought, listJournal, listThreads } from "@/lib/store";
import Link from "next/link";
import { mentorMode } from "@/lib/themes";

export const dynamic = "force-dynamic";

export default async function MentorPage({ searchParams }: { searchParams: Promise<{ thought?: string }> }) {
  const user = await requireUser();
  const { thought: thoughtId } = await searchParams;
  const thought = thoughtId ? await getThought(thoughtId) : null;
  const journal = thought ? (await listJournal(user.id)).find((entry) => entry.thoughtId === thought.id) : null;
  const threads = (await listThreads(user.id)).filter((thread) => thread.retain);
  const status = integrationStatus();
  return (
    <div className="page">
      <PageTitle kicker="A demanding conversation" title="AI Mentor">
        It will not agree with you by default. Context is kept only when you allow it.
      </PageTitle>
      <MentorStudio
        configured={status.llm}
        thoughtId={thought?.id || ""}
        thoughtTitle={thought ? thought.text : ""}
        journalExcerpt={journal?.questionResponse || ""}
      />
      {threads.length ? (
        <section style={{ marginTop: "2rem" }}>
          <p className="kicker">Remembered threads</p>
          <div className="stack">
            {threads.map((thread) => (
              <Link key={thread.id} href={`/mentor/${thread.id}`} className="card">
                <h2>{thread.title || mentorMode(thread.mode).label}</h2>
                <p className="small muted">{thread.updatedAt.slice(0, 10)}</p>
              </Link>
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
