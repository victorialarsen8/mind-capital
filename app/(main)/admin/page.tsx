import { redirect } from "next/navigation";
import { hideDiscussionAction, importContentAction, removeDiscussionAction } from "@/app/actions";
import { ThoughtForm } from "@/components/thought-form";
import { integrationStatus } from "@/lib/config";
import { listReports } from "@/lib/discussion";
import { requireUser } from "@/lib/guard";
import { contentCounts } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function AdminPage({ searchParams }: { searchParams: Promise<{ imported?: string }> }) {
  const user = await requireUser();
  if (user.role !== "admin") redirect("/today");
  const counts = await contentCounts();
  const reports = await listReports();
  const status = integrationStatus();
  const { imported } = await searchParams;
  return (
    <div className="page">
      <p className="kicker">Editor desk</p>
      <h1 className="serif" style={{ fontSize: "2.8rem", marginTop: 0 }}>Library</h1>
      {imported ? <p className="notice">Content files were read from disk and upserted. No rebuild was required.</p> : null}
      <ul>
        {Object.entries(counts).map(([key, value]) => <li key={key}>{key}: {value}</li>)}
      </ul>
      <p className="small muted">Database: {status.database}. Scheduler: {status.scheduler ? "running in this process" : "off"}. Cron secret: {status.cronSecret ? "set" : "not set"}.</p>
      <form action={importContentAction}><button className="btn-primary" type="submit">Import content files</button></form>
      <h2 className="serif">Reported notes</h2>
      {reports.length === 0 ? <p className="small muted">Nothing reported.</p> : null}
      <div className="stack">
        {reports.map((report) => (
          <article key={report.id} className="card">
            <p className="kicker">{report.author}{report.hidden ? " · hidden" : ""}</p>
            <p>{report.body}</p>
            <p className="small muted">{report.reason}</p>
            <form action={hideDiscussionAction}><input type="hidden" name="id" value={report.postId} /><button className="btn" type="submit">Hide</button></form>
            <form action={removeDiscussionAction}><input type="hidden" name="id" value={report.postId} /><button className="btn" type="submit">Delete</button></form>
          </article>
        ))}
      </div>
      <h2 className="serif">Add a thought</h2>
      <p className="small">New pieces stay marked for review unless you set them to verified after checking the source. Direct quotations with uncertain attribution are rejected.</p>
      <ThoughtForm />
    </div>
  );
}
