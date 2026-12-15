import { ProfileForms } from "@/components/profile-forms";
import { PushPanel } from "@/components/push-panel";
import { Crest } from "@/components/shell";
import { MemberNav } from "@/components/section-nav";
import { integrationStatus } from "@/lib/config";
import { requireUser } from "@/lib/guard";
import { memberNumber, memberSince } from "@/lib/membership";
import { listThinkers } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function ProfilePage() {
  const user = await requireUser();
  const thinkers = (await listThinkers()).map((thinker) => ({ slug: thinker.slug, name: thinker.name }));
  const status = integrationStatus();
  const notices: string[] = [];
  if (!status.email) notices.push("Email is not connected yet.");
  if (!status.push) notices.push("Browser reminders are not connected yet.");
  if (!status.llm) notices.push("The mentor is not available yet.");
  return (
    <div className="page">
      <MemberNav />
      <article className="member-card">
        <Crest size={36} />
        <div>
          <p className="member-name">{user.name}</p>
          <p className="small muted">Member {memberNumber(user.id)}</p>
          <p className="small muted">Member since {memberSince(user.createdAt, user.timezone)}</p>
        </div>
      </article>
      <ProfileForms name={user.name} email={user.email} timezone={user.timezone} deliveryTime={user.deliveryTime} profile={user.profile} thinkers={thinkers} notices={[]} />
      <section className="setup">
        <h2>Setup</h2>
        <p className="small muted">{user.email}. The morning note arrives with the day, at {user.deliveryTime}.</p>
        {user.role === "admin" ? <p><a className="text-link" href="/admin">Editor desk</a></p> : null}
        {notices.map((notice) => <p key={notice} className="notice">{notice}</p>)}
        <PushPanel configured={status.push} />
      </section>
    </div>
  );
}
