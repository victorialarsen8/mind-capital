import Link from "next/link";
import { PageTitle, SearchForm } from "@/components/bits";
import { Elsewhere, EmptySearch, MoreLink } from "@/components/search-form";
import { LibraryNav } from "@/components/section-nav";
import { requireUser } from "@/lib/guard";
import { arrangeLibrary, interestMatch } from "@/lib/library-order";
import { elsewhere, matchesQuery, visiblePage } from "@/lib/library-search";
import { shelfHitCounts } from "@/lib/shelf-hits";
import { listFollows, listThinkers } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function ThinkersPage({ searchParams }: { searchParams: Promise<{ q?: string; page?: string }> }) {
  const user = await requireUser();
  const { q = "", page } = await searchParams;
  const follows = new Set(await listFollows(user.id));
  const favourites = new Set(user.profile.favouriteThinkers);
  const thinkers = arrangeLibrary(
    (await listThinkers()).filter((thinker) => matchesQuery([thinker.name, thinker.epithet, thinker.bio, thinker.region, thinker.domains], q)),
    (thinker) => (favourites.has(thinker.slug) || follows.has(thinker.id) ? 2 : 0) + (interestMatch(user.profile.interests, thinker.domains) ? 1 : 0),
  );
  const view = visiblePage(thinkers, page);
  const links = elsewhere("thinkers", await shelfHitCounts(q), q);
  return (
    <div className="page page-wide">
      <LibraryNav />
      <PageTitle kicker="Library" title="Thinkers">
        Profiles include failures and criticism. Nobody here is treated as infallible.
      </PageTitle>
      <SearchForm placeholder="Search by name, region, or idea" value={q} />
      <Elsewhere links={links} />
      <EmptySearch show={Boolean(q.trim()) && thinkers.length === 0} />
      <div className="cards" style={{ marginTop: "1rem" }}>
        {view.items.map((thinker) => (
          <Link key={thinker.id} href={`/thinkers/${thinker.slug}`} className="card">
            <p className="kicker">{thinker.region} · {thinker.era}</p>
            <h2>{thinker.name}</h2>
            <p className="small">{thinker.epithet}</p>
            {follows.has(thinker.id) ? <p className="small muted">Following</p> : null}
          </Link>
        ))}
      </div>
      <MoreLink shown={view.items.length} total={view.total} q={q} page={view.page} />
    </div>
  );
}
