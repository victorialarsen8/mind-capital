import Link from "next/link";
import { PageTitle, SearchForm } from "@/components/bits";
import { requireUser } from "@/lib/guard";
import { listFollows, listThinkers } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function ThinkersPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const user = await requireUser();
  const { q } = await searchParams;
  const thinkers = await listThinkers(q);
  const follows = new Set(await listFollows(user.id));
  return (
    <div className="page page-wide">
      <PageTitle kicker="Read critically" title="Thinkers">
        Profiles include failures and criticism. Nobody here is treated as infallible.
      </PageTitle>
      <SearchForm placeholder="Search by name, region, or idea" value={q} />
      <div className="cards" style={{ marginTop: "1rem" }}>
        {thinkers.map((thinker) => (
          <Link key={thinker.id} href={`/thinkers/${thinker.slug}`} className="card">
            <p className="kicker">{thinker.region} · {thinker.era}</p>
            <h2>{thinker.name}</h2>
            <p className="small">{thinker.epithet}</p>
            {follows.has(thinker.id) ? <p className="small muted">Following</p> : null}
          </Link>
        ))}
      </div>
    </div>
  );
}
