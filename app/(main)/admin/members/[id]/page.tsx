import { notFound } from "next/navigation";
import { formatAverage, loadRoster, memberProgress } from "@/lib/admin";
import { requireAdmin } from "@/lib/guard";
import { formatLongDate } from "@/lib/time";

export const dynamic = "force-dynamic";

export default async function MemberProgressPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  const member = (await loadRoster()).find((row) => row.id === id);
  if (!member) notFound();
  const marks = await memberProgress(id);
  const active = marks.filter((mark) => mark.active).length;

  return (
    <div className="page">
      <p className="kicker">Member</p>
      <div className="page-head">
        <h1 className="serif page-title">{member.name}</h1>
        <p className="small muted">{member.email}</p>
        <p><a className="text-link" href="/admin">All members</a></p>
      </div>

      <section className="admin-stats admin-stats-detail" aria-label="Progress">
        <article>
          <strong>{member.days}</strong>
          <span>Days opened</span>
        </article>
        <article>
          <strong>{member.thoughts}</strong>
          <span>Thoughts viewed</span>
        </article>
        <article>
          <strong>{member.currentStreak}</strong>
          <span>Current streak</span>
        </article>
        <article>
          <strong>{member.longestStreak}</strong>
          <span>Longest streak</span>
        </article>
        <article>
          <strong>{member.challenges}</strong>
          <span>Challenges</span>
        </article>
        <article>
          <strong>{member.saved}</strong>
          <span>Thoughts saved</span>
        </article>
        <article>
          <strong>{member.journal}</strong>
          <span>Journal entries</span>
        </article>
        <article>
          <strong>{member.mentor}</strong>
          <span>Mentor messages</span>
        </article>
      </section>

      <section>
        <p className="kicker">The last 30 days</p>
        <div className="day-strip" aria-label={`${active} active days in the last month`}>
          {marks.map((mark) => (
            <i key={mark.date} className={mark.active ? "on" : ""} title={formatLongDate(mark.date)} />
          ))}
        </div>
        <p className="small muted">Joined {member.joinedLabel}. Last sign-in {member.lastSignInLabel}. Last active {member.lastActiveLabel}.</p>
        <p className="small muted">{member.loginCount === 1 ? "Signed in once." : `Signed in ${formatAverage(member.loginCount)} times.`} Delivery: {member.delivery}. Onboarding {member.onboarded ? "complete" : "still open"}.</p>
      </section>
    </div>
  );
}
