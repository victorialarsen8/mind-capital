import Link from "next/link";
import { PageTitle, SearchForm } from "@/components/bits";
import { requireUser } from "@/lib/guard";
import { listJournal, searchJournal } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function JournalIndex({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const user = await requireUser();
  const { q } = await searchParams;
  const entries = q ? await searchJournal(user.id, q) : await listJournal(user.id);
  return (
    <div className="page">
      <PageTitle kicker="Private" title="My Journal">
        Entries stay on your account. They leave only if you export them.
      </PageTitle>
      <div className="row">
        <Link className="btn-primary" href="/journal/new">New entry</Link>
        {entries.length ? <Link className="btn" href={`/journal/export?ids=${entries.map((entry) => entry.id).join(",")}`}>Export these to PDF</Link> : null}
      </div>
      <div style={{ margin: "1rem 0" }}><SearchForm placeholder="Search the full text of your journal" value={q} /></div>
      <div className="stack">
        {entries.map((entry) => (
          <Link key={entry.id} href={`/journal/${entry.id}`} className="card">
            <p className="kicker">{entry.localDate || "Undated"}{entry.tags.length ? ` · ${entry.tags.join(" · ")}` : ""}</p>
            <h2>{entry.questionResponse.slice(0, 140) || entry.observations.slice(0, 140) || "Untitled note"}</h2>
            {entry.hasVoice ? <p className="small muted">Includes a voice note</p> : null}
          </Link>
        ))}
        {entries.length === 0 ? <p>No entries yet. The question of the day is a place to begin, not a requirement.</p> : null}
      </div>
    </div>
  );
}
