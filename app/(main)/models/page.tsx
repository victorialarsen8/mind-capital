import Link from "next/link";
import { PageTitle, SearchForm } from "@/components/bits";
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
      <div className="cards" style={{ marginTop: "1rem" }}>
        {models.map((model) => (
          <Link key={model.id} href={`/models/${model.slug}`} className="card">
            <h2>{model.name}</h2>
            <p className="small">{model.meaning.slice(0, 160)}…</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
