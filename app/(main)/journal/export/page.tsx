import { notFound } from "next/navigation";
import { PdfExport } from "@/components/pdf-export";
import { requireUser } from "@/lib/guard";
import { getJournal, getThought } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function ExportPage({ searchParams }: { searchParams: Promise<{ ids?: string }> }) {
  const user = await requireUser();
  const { ids } = await searchParams;
  const selected = (ids || "").split(",").map((id) => id.trim()).filter(Boolean);
  if (!selected.length) notFound();
  const entries = [];
  for (const id of selected) {
    const entry = await getJournal(user.id, id);
    if (!entry) continue;
    const thought = entry.thoughtId ? await getThought(entry.thoughtId) : null;
    entries.push({
      date: entry.localDate,
      question: thought?.question || "",
      response: entry.questionResponse,
      observations: entry.observations,
      applications: entry.applications,
      actions: entry.actionPoints,
      tags: entry.tags,
      guided: entry.guided,
    });
  }
  return (
    <div className="page">
      <p className="kicker">Export</p>
      <h1 className="serif" style={{ fontSize: "2.6rem", marginTop: 0 }}>Selected entries</h1>
      <p className="muted">The PDF is generated in your browser from these private entries. Nothing is published.</p>
      <PdfExport name={user.name} entries={entries} />
    </div>
  );
}
