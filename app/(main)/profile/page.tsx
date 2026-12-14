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
  if (!status.email) notices.push("Email delivery needs configuration: set RESEND_API_KEY and EMAIL_FROM, or SMTP_HOST and SMTP_FROM. The toggles will not send mail until then.");
  if (!status.push) notices.push("Web push needs configuration: set VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY, and VAPID_SUBJECT. Generate a key pair with npx web-push generate-vapid-keys.");
  if (!status.llm) notices.push("The AI mentor needs LLM_API_KEY, LLM_BASE_URL, and LLM_MODEL.");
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
        <p className="small muted">{user.email}. Delivery {user.deliveryTime}, {user.timezone}. These connections are optional. A home-screen widget for the daily thought is in the phone app, under Appearance.</p>
        <p className="small muted">On Vercel Hobby the reminder goes out once a day, at 04:00 UTC (08:00 in Asia/Dubai). A different delivery time is kept, and that day’s thought still goes out in the same run. An exact clock time needs Vercel Pro, or another scheduler calling the daily dispatch.</p>
        {user.role === "admin" ? <p><a className="text-link" href="/admin">Editor desk</a></p> : null}
        {notices.map((notice) => <p key={notice} className="notice">{notice}</p>)}
        <PushPanel configured={status.push} />
      </section>
    </div>
  );
}
