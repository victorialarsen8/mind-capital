import { notFound } from "next/navigation";
import { deleteJournalAction } from "@/app/actions";
import { JournalEditor } from "@/components/journal-editor";
import { requireUser } from "@/lib/guard";
import { getJournal, getThought } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function JournalEntryPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ saved?: string }> }) {
  const user = await requireUser();
  const { id } = await params;
  const query = await searchParams;
  const entry = await getJournal(user.id, id);
  if (!entry) notFound();
  const thought = entry.thoughtId ? await getThought(entry.thoughtId) : null;
  return (
    <div className="page">
      <p className="kicker">{entry.localDate || "Journal"}</p>
      <h1 className="serif" style={{ fontSize: "2.6rem", marginTop: 0 }}>Edit entry</h1>
      <JournalEditor entry={entry} date={entry.localDate} thoughtId={entry.thoughtId} question={thought?.question || ""} saved={query.saved === "1"} />
      <form action={deleteJournalAction} className="no-print" style={{ marginTop: "1rem" }}>
        <input type="hidden" name="id" value={entry.id} />
        <button className="btn" type="submit">Delete entry</button>
      </form>
    </div>
  );
}
