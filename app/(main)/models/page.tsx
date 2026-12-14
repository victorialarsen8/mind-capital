import Link from "next/link";
import { PageTitle, SearchForm } from "@/components/bits";
import { FlipCard } from "@/components/flip-card";
import { LibraryNav } from "@/components/section-nav";
import { requireUser } from "@/lib/guard";
import { listModels } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function ModelsPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  await requireUser();
  const { q } = await searchParams;
  const models = await listModels(q);
  return (
    <div className="page page-wide">
      <LibraryNav />
      <PageTitle kicker="Library" title="Mental models">
        Each model includes where it helps, where it misleads, and an exercise you can actually write.
      </PageTitle>
      <SearchForm placeholder="Search models" value={q} />
      <div className="preview-grid">
        {models.map((model) => (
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
    </div>
  );
}
