import Link from "next/link";
import { PageTitle, SearchForm } from "@/components/bits";
import { Elsewhere, EmptySearch } from "@/components/search-form";
import { LibraryNav } from "@/components/section-nav";
import { requireUser } from "@/lib/guard";
import { elsewhere, matchesQuery } from "@/lib/library-search";
import { shelfHitCounts } from "@/lib/shelf-hits";
import { listChallenges } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function ChallengesPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  await requireUser();
  const { q = "" } = await searchParams;
  const challenges = (await listChallenges()).filter((item) => matchesQuery([item.title, item.prompt, item.body, item.themes], q));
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
        {challenges.map((item) => (
          <Link key={item.id} href={`/challenges/${item.slug}`} className="card">
            <p className="kicker">{item.kind === "case" ? "Case" : "Reflection"} · {item.cadence}</p>
            <h2>{item.title}</h2>
            <p className="small">{item.prompt}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
