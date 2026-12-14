import { ProfileForms } from "@/components/profile-forms";
import { PushPanel } from "@/components/push-panel";
import { integrationStatus } from "@/lib/config";
import { requireUser } from "@/lib/guard";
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
      <p className="kicker">Account</p>
      <h1 className="serif" style={{ fontSize: "3rem", marginTop: 0 }}>{user.name}</h1>
      <p className="muted">{user.email} · {user.timezone} · delivery {user.deliveryTime}</p>
      <PushPanel configured={status.push} />
      <ProfileForms name={user.name} email={user.email} timezone={user.timezone} deliveryTime={user.deliveryTime} profile={user.profile} thinkers={thinkers} notices={notices} />
    </div>
  );
}
