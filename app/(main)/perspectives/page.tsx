import Link from "next/link";
import { PageTitle, SearchForm } from "@/components/bits";
import { Elsewhere, EmptySearch, MoreLink } from "@/components/search-form";
import { FlipCard } from "@/components/flip-card";
import { LibraryNav } from "@/components/section-nav";
import { requireUser } from "@/lib/guard";
import { elsewhere, matchesQuery, visiblePage } from "@/lib/library-search";
import { shelfHitCounts } from "@/lib/shelf-hits";
import { listContrasts } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function PerspectivesPage({ searchParams }: { searchParams: Promise<{ q?: string; page?: string }> }) {
  await requireUser();
  const { q = "", page } = await searchParams;
  const items = (await listContrasts()).filter((item) => matchesQuery([item.title, item.prompt, item.sideATitle, item.sideBTitle, item.sideABody, item.sideBBody], q));
  const view = visiblePage(items, page);
  const links = elsewhere("perspectives", await shelfHitCounts(q), q);
  return (
    <div className="page">
      <LibraryNav />
      <PageTitle kicker="Library" title="Perspectives">
        Two serious positions, their merits and their limits. The conclusion is yours.
      </PageTitle>
      <SearchForm placeholder="Search perspectives" value={q} />
      <Elsewhere links={links} />
      <EmptySearch show={Boolean(q.trim()) && items.length === 0} />
      <div className="preview-grid">
        {view.items.map((item) => (
          <FlipCard
            key={item.id}
            compact
            label={item.title}
            front={<h2 className="serif preview-title">{item.title}</h2>}
            back={
              <>
                <p className="small">{item.sideATitle} and {item.sideBTitle}. Each has merits and a limit. The conclusion is yours.</p>
                <p><Link className="text-link" href={`/perspectives/${item.slug}`}>Hold both</Link></p>
              </>
            }
          />
        ))}
      </div>
      <MoreLink shown={view.items.length} total={view.total} q={q} page={view.page} />
    </div>
  );
}
