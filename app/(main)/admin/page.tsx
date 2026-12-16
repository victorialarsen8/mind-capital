import { requireAdmin } from "@/lib/guard";
import {
  filterMembers,
  formatAverage,
  loadOverview,
  loadRoster,
  pageMembers,
  parseDir,
  parseSort,
  sortMembers,
  type SortKey,
} from "@/lib/admin";
import { formatLongDate } from "@/lib/time";

export const dynamic = "force-dynamic";

const COLUMNS: { key: SortKey; label: string }[] = [
  { key: "name", label: "Name" },
  { key: "email", label: "Email" },
  { key: "joined", label: "Joined" },
  { key: "lastSignIn", label: "Last sign-in" },
  { key: "lastActive", label: "Last active" },
  { key: "days", label: "Days" },
  { key: "thoughts", label: "Thoughts" },
  { key: "currentStreak", label: "Current" },
  { key: "longestStreak", label: "Longest" },
  { key: "challenges", label: "Challenges" },
  { key: "saved", label: "Saved" },
  { key: "journal", label: "Journal" },
  { key: "mentor", label: "Mentor" },
  { key: "delivery", label: "Delivery" },
  { key: "onboarded", label: "Onboarding" },
];

function hrefFor(query: string, sort: string, dir: string, page?: number) {
  const params = new URLSearchParams();
  if (query) params.set("q", query);
  if (sort) params.set("sort", sort);
  if (dir) params.set("dir", dir);
  if (page && page > 1) params.set("page", String(page));
  const text = params.toString();
  return text ? `/admin?${text}` : "/admin";
}

export default async function AdminPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; sort?: string; dir?: string; page?: string }>;
}) {
  await requireAdmin();
  const params = await searchParams;
  const query = (params.q || "").trim();
  const sort = parseSort(params.sort);
  const dir = parseDir(params.dir, sort);
  const roster = await loadRoster();
  const { overview, chart } = await loadOverview(roster);
  const members = sortMembers(filterMembers(roster, query), sort, dir);
  const paged = pageMembers(members, Number(params.page) || 1);
  const peak = Math.max(1, ...chart.map((day) => day.count));
  const exportHref = `/admin/export${query || sort !== "joined" || dir !== "desc" ? `?${new URLSearchParams({ ...(query ? { q: query } : {}), sort, dir }).toString()}` : ""}`;

  return (
    <div className="page page-wide">
      <p className="kicker">Members</p>
      <div className="page-head admin-head">
        <h1 className="serif page-title">A quiet look at the circle</h1>
        <p className="admin-links">
          <a className="text-link" href="/admin/desk">Reported notes</a>
          <a className="text-link" href={exportHref}>Download</a>
        </p>
      </div>

      <section className="admin-stats" aria-label="Membership">
        <article>
          <strong>{overview.total}</strong>
          <span>Members</span>
        </article>
        <article>
          <strong>{overview.newWeek}</strong>
          <span>New in 7 days</span>
        </article>
        <article>
          <strong>{overview.newMonth}</strong>
          <span>New in 30 days</span>
        </article>
        <article>
          <strong>{overview.activeToday}</strong>
          <span>Active today</span>
        </article>
        <article>
          <strong>{overview.signedToday}</strong>
          <span>Signed in today</span>
        </article>
        <article>
          <strong>{overview.signedWeek}</strong>
          <span>Signed in, 7 days</span>
        </article>
        <article>
          <strong>{overview.signedMonth}</strong>
          <span>Signed in, 30 days</span>
        </article>
      </section>

      <section className="admin-chart" aria-label="Daily activity for the last 30 days">
        <p className="kicker">Daily activity</p>
        <div className="bars">
          {chart.map((day) => (
            <span
              key={day.date}
              title={`${formatLongDate(day.date)} · ${day.count}`}
              style={{ height: `${Math.max(6, (day.count / peak) * 100)}%`, opacity: day.count ? 0.78 : 0.2 }}
            />
          ))}
        </div>
        <p className="small muted">
          On average, a member has opened {formatAverage(overview.averageDays)} {overview.averageDays === 1 ? "day" : "days"} and completed {formatAverage(overview.averageChallenges)} {overview.averageChallenges === 1 ? "challenge" : "challenges"}.
        </p>
      </section>

      <form className="search-field admin-search" action="/admin" method="get">
        <input type="search" name="q" defaultValue={query} placeholder="Name or email" aria-label="Search members" />
        <input type="hidden" name="sort" value={sort} />
        <input type="hidden" name="dir" value={dir} />
        {query ? <a className="search-clear" href={hrefFor("", sort, dir)} aria-label="Clear search">×</a> : null}
      </form>

      <div className="roster-wrap">
        <table className="roster">
          <thead>
            <tr>
              {COLUMNS.map((column) => {
                const next = sort === column.key && dir === "asc" ? "desc" : "asc";
                return (
                  <th key={column.key} aria-sort={sort === column.key ? (dir === "asc" ? "ascending" : "descending") : "none"}>
                    <a href={hrefFor(query, column.key, sort === column.key ? next : column.key === "name" || column.key === "email" || column.key === "delivery" ? "asc" : "desc")}>{column.label}</a>
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {paged.rows.length === 0 ? (
              <tr>
                <td colSpan={COLUMNS.length} className="muted">No members match.</td>
              </tr>
            ) : paged.rows.map((member) => (
              <tr key={member.id}>
                <td><a className="text-link" href={`/admin/members/${member.id}`}>{member.name}</a></td>
                <td>{member.email}</td>
                <td>{member.joinedLabel}</td>
                <td>{member.lastSignInLabel}</td>
                <td>{member.lastActiveLabel}</td>
                <td>{member.days}</td>
                <td>{member.thoughts}</td>
                <td>{member.currentStreak}</td>
                <td>{member.longestStreak}</td>
                <td>{member.challenges}</td>
                <td>{member.saved}</td>
                <td>{member.journal}</td>
                <td>{member.mentor}</td>
                <td>{member.delivery}</td>
                <td>{member.onboarded ? "Yes" : "No"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {paged.pages > 1 ? (
        <p className="admin-pages">
          {paged.page > 1 ? <a className="text-link" href={hrefFor(query, sort, dir, paged.page - 1)}>Previous</a> : <span className="muted">Previous</span>}
          <span className="muted">{paged.page} of {paged.pages}</span>
          {paged.page < paged.pages ? <a className="text-link" href={hrefFor(query, sort, dir, paged.page + 1)}>Next</a> : <span className="muted">Next</span>}
        </p>
      ) : null}
    </div>
  );
}
