import Link from "next/link";
import { PageTitle, SearchForm } from "@/components/bits";
import { Elsewhere, EmptySearch, MoreLink } from "@/components/search-form";
import { FlipCard } from "@/components/flip-card";
import { LibraryNav } from "@/components/section-nav";
import { requireUser } from "@/lib/guard";
import { elsewhere, matchesQuery, visiblePage } from "@/lib/library-search";
import { shelfHitCounts } from "@/lib/shelf-hits";
import { listModels } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function ModelsPage({ searchParams }: { searchParams: Promise<{ q?: string; page?: string }> }) {
  await requireUser();
  const { q = "", page } = await searchParams;
  const models = (await listModels()).filter((model) => matchesQuery([model.name, model.meaning, model.whyItMatters, model.whenToUse, model.relatedSlugs], q));
  const view = visiblePage(models, page);
  const links = elsewhere("models", await shelfHitCounts(q), q);
  return (
    <div className="page page-wide">
      <LibraryNav />
      <PageTitle kicker="Library" title="Mental models">
        Each model includes where it helps, where it misleads, and an exercise you can actually write.
      </PageTitle>
      <SearchForm placeholder="Search models" value={q} />
      <Elsewhere links={links} />
      <EmptySearch show={Boolean(q.trim()) && models.length === 0} />
      <div className="preview-grid">
        {view.items.map((model) => (
          <FlipCard
            key={model.id}
            compact
            label={model.name}
            front={<h2 className="serif preview-title">{model.name}</h2>}
            back={
              <>
                <p className="small">{model.meaning.slice(0, 220)}…</p>
                <p><Link className="text-link" href={`/models/${model.slug}`}>Read the model</Link></p>
              </>
            }
          />
        ))}
      </div>
      <MoreLink shown={view.items.length} total={view.total} q={q} page={view.page} />
    </div>
  );
}
