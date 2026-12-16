import Link from "next/link";
import { PageTitle, SearchForm } from "@/components/bits";
import { Elsewhere, EmptySearch, MoreLink } from "@/components/search-form";
import { LibraryNav } from "@/components/section-nav";
import { requireUser } from "@/lib/guard";
import { arrangeLibrary, interestMatch } from "@/lib/library-order";
import { elsewhere, matchesQuery, visiblePage } from "@/lib/library-search";
import { shelfHitCounts } from "@/lib/shelf-hits";
import { listChallenges } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function ChallengesPage({ searchParams }: { searchParams: Promise<{ q?: string; page?: string }> }) {
  const user = await requireUser();
  const { q = "", page } = await searchParams;
  const challenges = arrangeLibrary(
    (await listChallenges()).filter((item) => matchesQuery([item.title, item.prompt, item.body, item.themes], q)),
    (item) => (interestMatch(user.profile.interests, item.themes) ? 1 : 0),
  );
  const view = visiblePage(challenges, page);
  const links = elsewhere("challenges", await shelfHitCounts(q), q);
  return (
    <div className="page">
      <LibraryNav />
      <PageTitle kicker="Library" title="Challenges">
        Cases ask you to decide before you see consequences. None of them has a single correct answer.
      </PageTitle>
      <SearchForm placeholder="Search challenges" value={q} />
      <Elsewhere links={links} />
      <EmptySearch show={Boolean(q.trim()) && challenges.length === 0} />
      <div className="stack">
        {view.items.map((item) => (
          <Link key={item.id} href={`/challenges/${item.slug}`} className="card">
            <p className="kicker">{item.kind === "case" ? "Case" : "Reflection"} · {item.cadence}</p>
            <h2>{item.title}</h2>
            <p className="small">{item.prompt}</p>
          </Link>
        ))}
      </div>
      <MoreLink shown={view.items.length} total={view.total} q={q} page={view.page} />
    </div>
  );
}
