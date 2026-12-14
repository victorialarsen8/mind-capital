import Link from "next/link";
import { readNotificationAction } from "@/app/actions";
import { MemberNav } from "@/components/section-nav";
import { requireUser } from "@/lib/guard";
import { listNotifications } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function NotificationsPage() {
  const user = await requireUser();
  const items = await listNotifications(user.id);
  return (
    <div className="page">
      <MemberNav />
      <p className="kicker">Membership</p>
      <h1 className="serif page-title">Notices</h1>
      <form action={readNotificationAction}><input type="hidden" name="id" value="all" /><button className="btn" type="submit">Mark all read</button></form>
      <div className="stack" style={{ marginTop: "1rem" }}>
        {items.map((item) => (
          <article key={item.id} className="card">
            <p className="kicker">{item.readAt ? "Read" : "New"}</p>
            <h2>{item.title}</h2>
            <p className="small">{item.body}</p>
            <div className="row">
              <Link className="btn" href={item.href}>Open</Link>
              {!item.readAt ? (
                <form action={readNotificationAction}><input type="hidden" name="id" value={item.id} /><button className="btn" type="submit">Mark read</button></form>
              ) : null}
            </div>
          </article>
        ))}
        {items.length === 0 ? <p>Nothing waiting. Reminders follow the times you set, and only the ones you left on.</p> : null}
      </div>
    </div>
  );
}
