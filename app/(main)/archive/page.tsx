import Link from "next/link";
import { PageTitle } from "@/components/bits";
import { requireUser } from "@/lib/guard";
import { listAssignments } from "@/lib/store";
import { monthBounds, shiftDate, zonedClock } from "@/lib/time";

export const dynamic = "force-dynamic";

const DOW = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export default async function ArchivePage({ searchParams }: { searchParams: Promise<{ month?: string }> }) {
  const user = await requireUser();
  const params = await searchParams;
  const today = zonedClock(user.timezone).localDate;
  const month = /^\d{4}-\d{2}$/.test(params.month || "") ? params.month! : today.slice(0, 7);
  const { start, end } = monthBounds(month);
  const joined = zonedClock(user.timezone, new Date(user.createdAt)).localDate;
  const assigned = new Set((await listAssignments(user.id)).map((item) => item.localDate));
  const firstWeekday = new Date(`${start}T12:00:00Z`).getUTCDay();
  const lead = (firstWeekday + 6) % 7;
  const days = Number(end.slice(-2));
  const prev = shiftDate(start, -1).slice(0, 7);
  const next = shiftDate(end, 1).slice(0, 7);
  return (
    <div className="page">
      <PageTitle kicker="Calendar" title="Past thoughts">
        A day opens as the same card: the thought on the front, the perspective when you turn it. Days before your membership stay closed.
      </PageTitle>
      <div className="row" style={{ marginBottom: "1rem" }}>
        <Link className="btn" href={`/archive?month=${prev}`}>Previous</Link>
        <strong>{month}</strong>
        {next <= today.slice(0, 7) ? <Link className="btn" href={`/archive?month=${next}`}>Next</Link> : null}
      </div>
      <div className="calendar">
        {DOW.map((label) => <span className="dow" key={label}>{label}</span>)}
        {Array.from({ length: lead }, (_, index) => <span key={`e-${index}`} />)}
        {Array.from({ length: days }, (_, index) => {
          const date = `${month}-${String(index + 1).padStart(2, "0")}`;
          if (date > today || date < joined) return <span key={date} className="muted">{index + 1}</span>;
          return (
            <Link key={date} href={`/today?date=${date}`} data-today={date === today ? "true" : undefined} title={assigned.has(date) ? "Opened" : "Not opened yet"}>
              {index + 1}
            </Link>
          );
        })}
      </div>
    </div>
  );
}
