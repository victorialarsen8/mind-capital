import { JournalEditor } from "@/components/journal-editor";
import { requireUser } from "@/lib/guard";
import { getThought } from "@/lib/store";
import { zonedClock } from "@/lib/time";

export const dynamic = "force-dynamic";

export default async function NewJournalPage({ searchParams }: { searchParams: Promise<{ date?: string; thought?: string }> }) {
  const user = await requireUser();
  const params = await searchParams;
  const date = params.date || zonedClock(user.timezone).localDate;
  const thought = params.thought ? await getThought(params.thought) : null;
  return (
    <div className="page">
      <p className="kicker">New entry · {date}</p>
      <h1 className="serif" style={{ fontSize: "2.6rem", marginTop: 0 }}>Write</h1>
      <JournalEditor date={date} thoughtId={thought?.id || ""} question={thought?.question || ""} />
    </div>
  );
}
